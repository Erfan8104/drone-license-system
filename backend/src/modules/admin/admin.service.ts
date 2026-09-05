import { Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../middlewares/error.middleware';
import { AUDIT_ACTIONS, recordAudit } from '../../utils/audit';
import {
  type CompanyStatusValue,
  type PaginationParams,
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
// Suspension/Rejection فقط روی اقدامات آینده اثر می‌گذارد؛ Dispatchها و Applicationهای
// قبلی دست‌نخورده باقی می‌مانند (طبق نیازمندی Phase 6 بخش ۱۰).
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
    throw new AppError(
      400,
      'INVALID_STATUS_TRANSITION',
      'شرکت هم‌اکنون در همین وضعیت قرار دارد.',
    );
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
// Company همچنان می‌تواند محدوده‌های خودش را مدیریت کند (ماژول company بدون تغییر).
// این توابع فقط دید/کنترل اضافه برای Admin روی همان جدول را فراهم می‌کنند.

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
      status === 'ACTIVE' ? AUDIT_ACTIONS.SERVICE_AREA_ACTIVATED : AUDIT_ACTIONS.SERVICE_AREA_DEACTIVATED,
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
          applicant: {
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
        applicant: { select: { id: true, fullName: true, email: true } },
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
  ] = await Promise.all([
    prisma.company.count(),
    prisma.company.count({ where: { status: 'PENDING' } }),
    prisma.company.count({ where: { status: 'ACTIVE' } }),
    prisma.company.count({ where: { status: 'SUSPENDED' } }),
    prisma.licenseApplication.count(),
    prisma.licenseApplication.count({ where: { status: 'DISPATCHED' } }),
    prisma.licenseApplication.count({ where: { status: 'APPROVED' } }),
    prisma.licenseApplication.count({ where: { status: 'NO_COMPANY_FOUND' } }),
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
  };
}
