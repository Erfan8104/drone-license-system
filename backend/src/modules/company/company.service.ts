import { prisma } from '../../config/prisma';
import { AppError } from '../../middlewares/error.middleware';
import { AUDIT_ACTIONS, recordAudit } from '../../utils/audit';

// ===================== Profile =====================

export async function getMyProfile(companyId: string) {
  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!company) {
    throw new AppError(404, 'COMPANY_NOT_FOUND', 'شرکت یافت نشد.');
  }
  return company;
}

export interface UpdateProfileInput {
  name?: string;
  phone?: string;
  email?: string;
  address?: string;
  description?: string;
}

export async function updateMyProfile(companyId: string, input: UpdateProfileInput) {
  await getMyProfile(companyId);

  return prisma.company.update({
    where: { id: companyId },
    data: { ...input },
  });
}

// ===================== Service Areas =====================

export interface ServiceAreaInput {
  name: string;
  geometry: unknown;
  centerLat: number;
  centerLng: number;
}

export async function listServiceAreas(companyId: string) {
  return prisma.companyServiceArea.findMany({
    where: { companyId },
    orderBy: { createdAt: 'desc' },
  });
}

async function assertServiceAreaOwnership(companyId: string, id: string) {
  const area = await prisma.companyServiceArea.findFirst({ where: { id, companyId } });
  if (!area) {
    throw new AppError(404, 'SERVICE_AREA_NOT_FOUND', 'محدوده فعالیت یافت نشد.');
  }
  return area;
}

export async function getServiceArea(companyId: string, id: string) {
  return assertServiceAreaOwnership(companyId, id);
}

export async function createServiceArea(companyId: string, input: ServiceAreaInput) {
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

export async function updateServiceArea(companyId: string, id: string, input: ServiceAreaInput) {
  await assertServiceAreaOwnership(companyId, id);

  return prisma.companyServiceArea.update({
    where: { id },
    data: {
      name: input.name,
      geometry: input.geometry as never,
      centerLat: input.centerLat,
      centerLng: input.centerLng,
    },
  });
}

export async function deleteServiceArea(companyId: string, id: string) {
  await assertServiceAreaOwnership(companyId, id);
  await prisma.companyServiceArea.delete({ where: { id } });
}

// Phase 6 — فعال/غیرفعال کردن یک محدوده فعالیت توسط خود شرکت.
// Geographic Matching فقط محدوده‌های ACTIVE را در نظر می‌گیرد (dispatch.service.ts).
export async function updateServiceAreaStatus(
  companyId: string,
  id: string,
  status: 'ACTIVE' | 'INACTIVE',
  actorUserId: string,
) {
  await assertServiceAreaOwnership(companyId, id);

  const updated = await prisma.companyServiceArea.update({
    where: { id },
    data: { status },
  });

  await recordAudit(prisma, {
    actorUserId,
    action: status === 'ACTIVE' ? AUDIT_ACTIONS.SERVICE_AREA_ACTIVATED : AUDIT_ACTIONS.SERVICE_AREA_DEACTIVATED,
    entityType: 'CompanyServiceArea',
    entityId: id,
    metadata: { companyId },
  });

  return updated;
}

// ===================== Applications (Dispatch Review) =====================

// یک Company فقط Applicationهایی را می‌بیند که برای خودش Dispatch شده‌اند.
export async function listMyApplications(companyId: string) {
  const dispatches = await prisma.applicationDispatch.findMany({
    where: { companyId },
    include: {
      application: {
        include: {
          applicant: { select: { id: true, fullName: true, phone: true, email: true } },
          drone: true,
          flightArea: true,
        },
      },
    },
    orderBy: { assignedAt: 'desc' },
  });

  return dispatches;
}

async function assertDispatchOwnership(companyId: string, applicationId: string) {
  const dispatch = await prisma.applicationDispatch.findUnique({
    where: { applicationId_companyId: { applicationId, companyId } },
  });
  if (!dispatch) {
    throw new AppError(
      403,
      'DISPATCH_NOT_FOUND',
      'این درخواست برای شرکت شما ارسال نشده است یا دسترسی ندارید.',
    );
  }
  return dispatch;
}

export async function getApplicationDetail(companyId: string, applicationId: string) {
  const dispatch = await assertDispatchOwnership(companyId, applicationId);

  const application = await prisma.licenseApplication.findUnique({
    where: { id: applicationId },
    include: {
      applicant: { select: { id: true, fullName: true, phone: true, email: true } },
      drone: true,
      flightArea: true,
      approvedCompany: { select: { id: true, name: true } },
    },
  });

  if (!application) {
    throw new AppError(404, 'APPLICATION_NOT_FOUND', 'درخواست یافت نشد.');
  }

  return { application, dispatch };
}

// PENDING → VIEWED (فقط یک‌بار؛ اگر قبلاً VIEWED/APPROVED/REJECTED/CLOSED شده، دست نمی‌خورد)
export async function viewApplication(companyId: string, applicationId: string) {
  await assertDispatchOwnership(companyId, applicationId);

  await prisma.applicationDispatch.updateMany({
    where: { applicationId, companyId, status: 'PENDING' },
    data: { status: 'VIEWED', viewedAt: new Date() },
  });

  return getApplicationDetail(companyId, applicationId);
}

// Phase 5.5 — Approve: باید Atomic باشد تا از تأیید همزمان توسط چند شرکت جلوگیری شود.
export async function approveApplication(companyId: string, applicationId: string, actorUserId: string) {
  await assertDispatchOwnership(companyId, applicationId);

  const company = await prisma.company.findUnique({ where: { id: companyId } });
  // Phase 6: PENDING/SUSPENDED/REJECTED — هیچ‌کدام اجازه Approve ندارند؛ فقط ACTIVE.
  if (!company || company.status !== 'ACTIVE') {
    throw new AppError(403, 'COMPANY_INACTIVE', 'شرکت شما در وضعیت فعال نیست.');
  }

  await prisma.$transaction(async (tx) => {
    // مرحله ۱: Dispatch همین شرکت باید هنوز PENDING/VIEWED باشد (قبلاً Approve/Reject/Close نشده)
    const dispatchUpdate = await tx.applicationDispatch.updateMany({
      where: { applicationId, companyId, status: { in: ['PENDING', 'VIEWED'] } },
      data: { status: 'APPROVED', reviewedAt: new Date() },
    });
    if (dispatchUpdate.count === 0) {
      throw new AppError(
        409,
        'DISPATCH_ALREADY_REVIEWED',
        'این درخواست قبلاً توسط شرکت شما بررسی شده است.',
      );
    }

    // مرحله ۲ (Compare-And-Swap اتمیک): فقط اگر هنوز هیچ شرکتی Application را Approve نکرده
    // باشد (approvedCompanyId هنوز null است)، این Update موفق می‌شود. اگر همزمان شرکت دیگری
    // زودتر موفق شده باشد، این Update با count=0 برمی‌گردد (چون approvedCompanyId دیگر null
    // نیست) و کل تراکنش با خطا Rollback می‌شود — یعنی مرحله ۱ هم برگردانده می‌شود.
    const appUpdate = await tx.licenseApplication.updateMany({
      where: { id: applicationId, approvedCompanyId: null, status: 'DISPATCHED' },
      data: { status: 'APPROVED', approvedCompanyId: companyId },
    });
    if (appUpdate.count === 0) {
      throw new AppError(
        409,
        'APPLICATION_ALREADY_APPROVED',
        'این درخواست قبلاً توسط شرکت دیگری تأیید شده است.',
      );
    }

    // مرحله ۳: تمام Dispatchهای دیگر که هنوز PENDING/VIEWED هستند، CLOSED می‌شوند.
    await tx.applicationDispatch.updateMany({
      where: {
        applicationId,
        companyId: { not: companyId },
        status: { in: ['PENDING', 'VIEWED'] },
      },
      data: { status: 'CLOSED' },
    });

    await recordAudit(tx, {
      actorUserId,
      action: AUDIT_ACTIONS.APPLICATION_APPROVED,
      entityType: 'LicenseApplication',
      entityId: applicationId,
      metadata: { companyId },
    });
  });

  return getApplicationDetail(companyId, applicationId);
}

// Phase 5.5 — Reject: فقط Dispatch همین شرکت را رد می‌کند. Application فقط وقتی که همه
// شرکت‌های واجد شرایط رد کرده باشند REJECTED می‌شود.
export async function rejectApplication(
  companyId: string,
  applicationId: string,
  reason: string,
  actorUserId: string,
) {
  await assertDispatchOwnership(companyId, applicationId);

  // Phase 6: شرکت SUSPENDED/PENDING/REJECTED نباید بتواند درخواست جدیدی را رد کند
  // (مشابه Approve). Dispatchهای قبلاً بررسی‌شده دست‌نخورده می‌مانند؛ این فقط اکشن جدید را می‌بندد.
  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!company || company.status !== 'ACTIVE') {
    throw new AppError(403, 'COMPANY_INACTIVE', 'شرکت شما در وضعیت فعال نیست.');
  }

  await prisma.$transaction(async (tx) => {
    const dispatchUpdate = await tx.applicationDispatch.updateMany({
      where: { applicationId, companyId, status: { in: ['PENDING', 'VIEWED'] } },
      data: { status: 'REJECTED', reviewedAt: new Date(), reviewNote: reason },
    });
    if (dispatchUpdate.count === 0) {
      throw new AppError(
        409,
        'DISPATCH_ALREADY_REVIEWED',
        'این درخواست قبلاً توسط شرکت شما بررسی شده است.',
      );
    }

    // اگر هیچ Dispatch دیگری در وضعیت PENDING/VIEWED باقی نمانده باشد، یعنی همه رد کرده‌اند.
    const remaining = await tx.applicationDispatch.count({
      where: { applicationId, status: { in: ['PENDING', 'VIEWED'] } },
    });

    if (remaining === 0) {
      // اطمینان از این‌که در همین حین توسط شرکت دیگری Approve نشده باشد.
      await tx.licenseApplication.updateMany({
        where: { id: applicationId, approvedCompanyId: null },
        data: { status: 'REJECTED' },
      });
    }

    await recordAudit(tx, {
      actorUserId,
      action: AUDIT_ACTIONS.APPLICATION_REJECTED,
      entityType: 'LicenseApplication',
      entityId: applicationId,
      metadata: { companyId, reason },
    });
  });

  return getApplicationDetail(companyId, applicationId);
}
