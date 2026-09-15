import { Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../middlewares/error.middleware';
import { AUDIT_ACTIONS, recordAudit } from '../../utils/audit';
import {
  type CompanyStatusValue,
  type DroneTypeValue,
  type DroneVerificationStatusValue,
  type PaginationParams,
  type UserRoleValue,
  isValidCompanyStatusTransition,
} from './admin.validation';

// ===================== Companies =====================

export interface ListCompaniesFilters extends PaginationParams {
  search?: string;
  status?: CompanyStatusValue;
}

export async function listCompanies(filters: ListCompaniesFilters) {
  const { page, pageSize, search, status } = filters;

  const where: Prisma.CompanyWhereInput = {
    ...(status ? { status } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { registrationNumber: { contains: search, mode: 'insensitive' } },
            { nationalId: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.company.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        _count: { select: { serviceAreas: true, dispatches: true } },
      },
    }),
    prisma.company.count({ where }),
  ]);

  return {
    items,
    pagination: { page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) },
  };
}

export async function getCompanyDetail(companyId: string) {
  const company = await prisma.company.findUnique({
    where: { id: companyId },
    include: {
      users: { select: { id: true, email: true, fullName: true, phone: true, isActive: true } },
      serviceAreas: { orderBy: { createdAt: 'desc' } },
    },
  });

  if (!company) {
    throw new AppError(404, 'COMPANY_NOT_FOUND', 'شرکت یافت نشد.');
  }

  const [serviceAreaCount, dispatchCount, approvedApplicationsCount, rejectedDispatchesCount] =
    await Promise.all([
      prisma.companyServiceArea.count({ where: { companyId } }),
      prisma.applicationDispatch.count({ where: { companyId } }),
      prisma.licenseApplication.count({ where: { approvedCompanyId: companyId } }),
      prisma.applicationDispatch.count({ where: { companyId, status: 'REJECTED' } }),
    ]);

  return {
    company,
    stats: {
      serviceAreaCount,
      dispatchCount,
      approvedApplicationsCount,
      rejectedApplicationsCount: rejectedDispatchesCount,
    },
  };
}

// Phase 6 — تغییر وضعیت شرکت با اعتبارسنجی Transition Matrix + ثبت Audit Log.
export async function updateCompanyStatus(
  actorUserId: string,
  companyId: string,
  nextStatus: CompanyStatusValue,
  reason: string | undefined,
) {
  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!company) {
    throw new AppError(404, 'COMPANY_NOT_FOUND', 'شرکت یافت نشد.');
  }

  const currentStatus = company.status as CompanyStatusValue;

  if (currentStatus === nextStatus) {
    throw new AppError(400, 'INVALID_STATUS_TRANSITION', 'شرکت هم‌اکنون در همین وضعیت قرار دارد.');
  }

  if (!isValidCompanyStatusTransition(currentStatus, nextStatus)) {
    throw new AppError(
      400,
      'INVALID_STATUS_TRANSITION',
      `تغییر وضعیت از «${currentStatus}» به «${nextStatus}» مجاز نیست.`,
    );
  }

  const actionMap: Record<string, string> = {
    'PENDING->ACTIVE': AUDIT_ACTIONS.COMPANY_APPROVED,
    'PENDING->REJECTED': AUDIT_ACTIONS.COMPANY_REJECTED,
    'ACTIVE->SUSPENDED': AUDIT_ACTIONS.COMPANY_SUSPENDED,
    'SUSPENDED->ACTIVE': AUDIT_ACTIONS.COMPANY_REACTIVATED,
    'ACTIVE->REJECTED': AUDIT_ACTIONS.COMPANY_REJECTED,
  };
  const action = actionMap[`${currentStatus}->${nextStatus}`];

  const updated = await prisma.$transaction(async (tx) => {
    const result = await tx.company.update({
      where: { id: companyId },
      data: { status: nextStatus, statusReason: reason ?? null },
    });

    await recordAudit(tx, {
      actorUserId,
      action: action as never,
      entityType: 'Company',
      entityId: companyId,
      metadata: { from: currentStatus, to: nextStatus, reason: reason ?? null },
    });

    return result;
  });

  return updated;
}

// ===================== Service Areas (Admin oversight) =====================

export async function listCompanyServiceAreas(companyId: string) {
  await ensureCompanyExists(companyId);
  return prisma.companyServiceArea.findMany({
    where: { companyId },
    orderBy: { createdAt: 'desc' },
  });
}

export interface AdminServiceAreaInput {
  name: string;
  geometry: unknown;
  centerLat: number;
  centerLng: number;
}

export async function createCompanyServiceArea(companyId: string, input: AdminServiceAreaInput) {
  await ensureCompanyExists(companyId);
  return prisma.companyServiceArea.create({
    data: {
      companyId,
      name: input.name,
      geometry: input.geometry as never,
      centerLat: input.centerLat,
      centerLng: input.centerLng,
    },
  });
}

export async function updateCompanyServiceArea(
  companyId: string,
  areaId: string,
  input: AdminServiceAreaInput,
) {
  await ensureServiceAreaExists(companyId, areaId);
  return prisma.companyServiceArea.update({
    where: { id: areaId },
    data: {
      name: input.name,
      geometry: input.geometry as never,
      centerLat: input.centerLat,
      centerLng: input.centerLng,
    },
  });
}

export async function updateCompanyServiceAreaStatus(
  companyId: string,
  areaId: string,
  status: 'ACTIVE' | 'INACTIVE',
  actorUserId: string,
) {
  await ensureServiceAreaExists(companyId, areaId);
  const updated = await prisma.companyServiceArea.update({
    where: { id: areaId },
    data: { status },
  });

  await recordAudit(prisma, {
    actorUserId,
    action:
      status === 'ACTIVE'
        ? AUDIT_ACTIONS.SERVICE_AREA_ACTIVATED
        : AUDIT_ACTIONS.SERVICE_AREA_DEACTIVATED,
    entityType: 'CompanyServiceArea',
    entityId: areaId,
    metadata: { companyId, byAdmin: true },
  });

  return updated;
}

export async function deleteCompanyServiceArea(companyId: string, areaId: string) {
  await ensureServiceAreaExists(companyId, areaId);
  await prisma.companyServiceArea.delete({ where: { id: areaId } });
}

async function ensureCompanyExists(companyId: string) {
  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!company) {
    throw new AppError(404, 'COMPANY_NOT_FOUND', 'شرکت یافت نشد.');
  }
  return company;
}

async function ensureServiceAreaExists(companyId: string, areaId: string) {
  const area = await prisma.companyServiceArea.findFirst({ where: { id: areaId, companyId } });
  if (!area) {
    throw new AppError(404, 'SERVICE_AREA_NOT_FOUND', 'محدوده فعالیت یافت نشد.');
  }
  return area;
}

// ===================== Applications (Admin monitoring — read-only) =====================

export interface ListApplicationsFilters extends PaginationParams {
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  applicantSearch?: string;
  approvedCompanyId?: string;
}

export async function listApplications(filters: ListApplicationsFilters) {
  const { page, pageSize, status, dateFrom, dateTo, applicantSearch, approvedCompanyId } = filters;

  const where: Prisma.LicenseApplicationWhereInput = {
    ...(status ? { status: status as never } : {}),
    ...(approvedCompanyId ? { approvedCompanyId } : {}),
    ...(dateFrom || dateTo
      ? {
          createdAt: {
            ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
            ...(dateTo ? { lte: new Date(dateTo) } : {}),
          },
        }
      : {}),
    ...(applicantSearch
      ? {
          user: {
            OR: [
              { fullName: { contains: applicantSearch, mode: 'insensitive' } },
              { email: { contains: applicantSearch, mode: 'insensitive' } },
            ],
          },
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.licenseApplication.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        user: { select: { id: true, fullName: true, email: true } },
        approvedCompany: { select: { id: true, name: true } },
        _count: { select: { dispatches: true } },
      },
    }),
    prisma.licenseApplication.count({ where }),
  ]);

  return {
    items,
    pagination: { page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) },
  };
}

// ===================== Dashboard summary =====================

// Phase 7 — تکمیل‌شده با آمار کاربران و پهپادها، علاوه بر شرکت‌ها و درخواست‌ها.
export async function getDashboardSummary() {
  const [
    totalCompanies,
    pendingCompanies,
    activeCompanies,
    suspendedCompanies,
    totalApplications,
    dispatchedApplications,
    approvedApplications,
    noCompanyFoundApplications,
    totalUsers,
    activeUsers,
    inactiveUsers,
    applicantUsers,
    expertUsers,
    adminUsers,
    companyUsers,
    totalDrones,
    pendingDrones,
    verifiedDrones,
    rejectedDrones,
  ] = await Promise.all([
    prisma.company.count(),
    prisma.company.count({ where: { status: 'PENDING' } }),
    prisma.company.count({ where: { status: 'ACTIVE' } }),
    prisma.company.count({ where: { status: 'SUSPENDED' } }),
    prisma.licenseApplication.count(),
    prisma.licenseApplication.count({ where: { status: 'DISPATCHED' } }),
    prisma.licenseApplication.count({ where: { status: 'APPROVED' } }),
    prisma.licenseApplication.count({ where: { status: 'NO_COMPANY_FOUND' } }),
    prisma.user.count(),
    prisma.user.count({ where: { isActive: true } }),
    prisma.user.count({ where: { isActive: false } }),
    prisma.user.count({ where: { role: 'APPLICANT' } }),
    prisma.user.count({ where: { role: 'EXPERT' } }),
    prisma.user.count({ where: { role: 'ADMIN' } }),
    prisma.user.count({ where: { role: 'COMPANY' } }),
    prisma.drone.count(),
    prisma.drone.count({ where: { verificationStatus: 'PENDING' } }),
    prisma.drone.count({ where: { verificationStatus: 'VERIFIED' } }),
    prisma.drone.count({ where: { verificationStatus: 'REJECTED' } }),
  ]);

  return {
    companies: {
      total: totalCompanies,
      pending: pendingCompanies,
      active: activeCompanies,
      suspended: suspendedCompanies,
    },
    applications: {
      total: totalApplications,
      dispatched: dispatchedApplications,
      approved: approvedApplications,
      noCompanyFound: noCompanyFoundApplications,
    },
    users: {
      total: totalUsers,
      active: activeUsers,
      inactive: inactiveUsers,
      byRole: {
        applicant: applicantUsers,
        expert: expertUsers,
        admin: adminUsers,
        company: companyUsers,
      },
    },
    drones: {
      total: totalDrones,
      pending: pendingDrones,
      verified: verifiedDrones,
      rejected: rejectedDrones,
    },
  };
}

// ===================== Users (Admin management) =====================

export interface ListUsersFilters extends PaginationParams {
  search?: string;
  role?: UserRoleValue;
  isActive?: boolean;
}

export async function listUsers(filters: ListUsersFilters) {
  const { page, pageSize, search, role, isActive } = filters;

  const where: Prisma.UserWhereInput = {
    ...(role ? { role } : {}),
    ...(isActive !== undefined ? { isActive } : {}),
    ...(search
      ? {
          OR: [
            { fullName: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
            { phone: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
        company: { select: { id: true, name: true } },
        _count: { select: { drones: true, applications: true } },
      },
    }),
    prisma.user.count({ where }),
  ]);

  return {
    items,
    pagination: { page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) },
  };
}

export async function getUserDetail(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      fullName: true,
      phone: true,
      role: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      company: { select: { id: true, name: true, status: true } },
      applicantProfile: {
        select: { nationalId: true, address: true, city: true, postalCode: true },
      },
    },
  });

  if (!user) {
    throw new AppError(404, 'USER_NOT_FOUND', 'کاربر یافت نشد.');
  }

  const [droneCount, applicationCount] = await Promise.all([
    prisma.drone.count({ where: { ownerId: userId } }),
    prisma.licenseApplication.count({ where: { userId } }),
  ]);

  return {
    user,
    stats: { droneCount, applicationCount },
  };
}

// Phase 7 — فعال/غیرفعال کردن کاربر توسط ادمین.
export async function updateUserStatus(
  actorUserId: string,
  userId: string,
  isActive: boolean,
  reason: string | undefined,
) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError(404, 'USER_NOT_FOUND', 'کاربر یافت نشد.');
  }

  if (actorUserId === userId && !isActive) {
    throw new AppError(
      400,
      'CANNOT_DEACTIVATE_SELF',
      'شما نمی‌توانید حساب کاربری خودتان را غیرفعال کنید.',
    );
  }

  if (user.isActive === isActive) {
    throw new AppError(
      400,
      'NO_STATUS_CHANGE',
      `کاربر هم‌اکنون ${isActive ? 'فعال' : 'غیرفعال'} است.`,
    );
  }

  const updated = await prisma.$transaction(async (tx) => {
    const result = await tx.user.update({
      where: { id: userId },
      data: { isActive },
      select: { id: true, email: true, fullName: true, role: true, isActive: true },
    });

    await recordAudit(tx, {
      actorUserId,
      action: isActive ? AUDIT_ACTIONS.USER_ACTIVATED : AUDIT_ACTIONS.USER_DEACTIVATED,
      entityType: 'User',
      entityId: userId,
      metadata: { reason: reason ?? null },
    });

    return result;
  });

  return updated;
}

// ===================== Audit Log (Admin viewing) =====================

export interface ListAuditLogFilters extends PaginationParams {
  action?: string;
  entityType?: string;
  actorUserId?: string;
  dateFrom?: string;
  dateTo?: string;
}

export async function listAuditLogs(filters: ListAuditLogFilters) {
  const { page, pageSize, action, entityType, actorUserId, dateFrom, dateTo } = filters;

  const where: Prisma.AuditLogWhereInput = {
    ...(action ? { action } : {}),
    ...(entityType ? { entityType } : {}),
    ...(actorUserId ? { actorUserId } : {}),
    ...(dateFrom || dateTo
      ? {
          createdAt: {
            ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
            ...(dateTo ? { lte: new Date(dateTo) } : {}),
          },
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        actor: { select: { id: true, fullName: true, email: true, role: true } },
      },
    }),
    prisma.auditLog.count({ where }),
  ]);

  return {
    items,
    pagination: { page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) },
  };
}

// ===================== Drones (Admin verification) =====================

export interface ListDronesFilters extends PaginationParams {
  search?: string;
  verificationStatus?: DroneVerificationStatusValue;
  droneType?: DroneTypeValue;
}

export async function listDrones(filters: ListDronesFilters) {
  const { page, pageSize, search, verificationStatus, droneType } = filters;

  const where: Prisma.DroneWhereInput = {
    ...(verificationStatus ? { verificationStatus } : {}),
    ...(droneType ? { droneType } : {}),
    ...(search
      ? {
          OR: [
            { model: { contains: search, mode: 'insensitive' } },
            { manufacturer: { contains: search, mode: 'insensitive' } },
            { serialNumber: { contains: search, mode: 'insensitive' } },
            { bodySerialNumber: { contains: search, mode: 'insensitive' } },
            { controllerSerialNumber: { contains: search, mode: 'insensitive' } },
            { registrationNumber: { contains: search, mode: 'insensitive' } },
            { owner: { fullName: { contains: search, mode: 'insensitive' } } },
            { owner: { email: { contains: search, mode: 'insensitive' } } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.drone.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        owner: { select: { id: true, fullName: true, email: true, phone: true } },
        _count: { select: { images: true } },
      },
    }),
    prisma.drone.count({ where }),
  ]);

  return {
    items,
    pagination: { page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) },
  };
}

export async function getDroneDetail(droneId: string) {
  const drone = await prisma.drone.findUnique({
    where: { id: droneId },
    include: {
      owner: { select: { id: true, fullName: true, email: true, phone: true } },
      images: true,
    },
  });

  if (!drone) {
    throw new AppError(404, 'DRONE_NOT_FOUND', 'پهپاد یافت نشد.');
  }

  return drone;
}

// Phase 7 — تأیید/رد پهپاد بر اساس تصاویر ثبت‌شده.
export async function updateDroneVerification(
  actorUserId: string,
  droneId: string,
  status: DroneVerificationStatusValue,
  reason: string | undefined,
) {
  const drone = await prisma.drone.findUnique({ where: { id: droneId } });
  if (!drone) {
    throw new AppError(404, 'DRONE_NOT_FOUND', 'پهپاد یافت نشد.');
  }

  if (drone.verificationStatus === status) {
    throw new AppError(400, 'NO_STATUS_CHANGE', 'پهپاد هم‌اکنون در همین وضعیت قرار دارد.');
  }

  const actionMap: Record<DroneVerificationStatusValue, string> = {
    VERIFIED: AUDIT_ACTIONS.DRONE_VERIFIED,
    REJECTED: AUDIT_ACTIONS.DRONE_REJECTED,
    PENDING: AUDIT_ACTIONS.DRONE_VERIFICATION_RESET,
  };

  const updated = await prisma.$transaction(async (tx) => {
    const result = await tx.drone.update({
      where: { id: droneId },
      data: { verificationStatus: status },
      include: { owner: { select: { id: true, fullName: true, email: true } } },
    });

    await recordAudit(tx, {
      actorUserId,
      action: actionMap[status] as never,
      entityType: 'Drone',
      entityId: droneId,
      metadata: { from: drone.verificationStatus, to: status, reason: reason ?? null },
    });

    return result;
  });

  return updated;
}
