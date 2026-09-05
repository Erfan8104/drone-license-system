import { prisma } from '../../config/prisma';
import { AppError } from '../../middlewares/error.middleware';
import { throwIfInvalid, validateSubmitReadiness } from './applications.validation';
import { dispatchApplication } from './dispatch.service';

export interface DraftInput {
  droneId?: string;
  activityType?: string;
  description?: string;
  flightDate?: string;
  flightTimeFrom?: string;
  flightTimeTo?: string;
  maxAltitudeM?: number;
}

// اطمینان از این‌که پهپاد متعلق به همان متقاضی است.
async function assertDroneOwnership(applicantId: string, droneId: string) {
  const drone = await prisma.drone.findFirst({ where: { id: droneId, ownerId: applicantId } });
  if (!drone) {
    throw new AppError(404, 'DRONE_NOT_FOUND', 'پهپاد یافت نشد یا متعلق به شما نیست.');
  }
  return drone;
}

// فقط درخواست‌های DRAFT یا NEEDS_CORRECTION قابل ویرایش هستند.
async function assertEditable(applicantId: string, applicationId: string) {
  const application = await prisma.licenseApplication.findFirst({
    where: { id: applicationId, applicantId },
  });
  if (!application) {
    throw new AppError(404, 'APPLICATION_NOT_FOUND', 'درخواست یافت نشد.');
  }
  if (!['DRAFT', 'NEEDS_CORRECTION'].includes(application.status)) {
    throw new AppError(
      422,
      'APPLICATION_NOT_EDITABLE',
      'فقط درخواست‌های در وضعیت پیش‌نویس یا نیازمند اصلاح قابل ویرایش هستند.',
    );
  }
  return application;
}

export async function listMyApplications(applicantId: string) {
  return prisma.licenseApplication.findMany({
    where: { applicantId },
    include: {
      drone: { select: { id: true, model: true, serialNumber: true } },
      // Phase 5.5: نام شرکت تأییدکننده (در صورت وجود) برای نمایش در لیست
      approvedCompany: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getApplicationById(applicantId: string, id: string) {
  const application = await prisma.licenseApplication.findFirst({
    where: { id, applicantId },
    include: {
      drone: true,
      // Phase 5.5: شرکت تأییدکننده (در صورت وجود)
      approvedCompany: { select: { id: true, name: true } },
    },
  });
  if (!application) {
    throw new AppError(404, 'APPLICATION_NOT_FOUND', 'درخواست یافت نشد.');
  }
  return application;
}

export async function createDraft(applicantId: string, input: DraftInput) {
  if (input.droneId) {
    await assertDroneOwnership(applicantId, input.droneId);
  }

  return prisma.licenseApplication.create({
    data: {
      applicantId,
      droneId: input.droneId,
      activityType: input.activityType as never,
      description: input.description,
      flightDate: input.flightDate ? new Date(input.flightDate) : undefined,
      flightTimeFrom: input.flightTimeFrom,
      flightTimeTo: input.flightTimeTo,
      maxAltitudeM: input.maxAltitudeM,
      status: 'DRAFT',
    },
  });
}

export async function updateDraft(applicantId: string, id: string, input: DraftInput) {
  const application = await assertEditable(applicantId, id);

  if (input.droneId) {
    await assertDroneOwnership(applicantId, input.droneId);
  }

  // اگر درخواستی که نیاز به اصلاح داشت دوباره ویرایش شود، به DRAFT برنمی‌گردد؛
  // فقط با submit مجدد به SUBMITTED می‌رود (طبق Workflow فاز ۸).
  return prisma.licenseApplication.update({
    where: { id: application.id },
    data: {
      droneId: input.droneId,
      activityType: input.activityType as never,
      description: input.description,
      flightDate: input.flightDate ? new Date(input.flightDate) : undefined,
      flightTimeFrom: input.flightTimeFrom,
      flightTimeTo: input.flightTimeTo,
      maxAltitudeM: input.maxAltitudeM,
    },
  });
}

export async function deleteDraft(applicantId: string, id: string) {
  const application = await assertEditable(applicantId, id);
  await prisma.licenseApplication.delete({ where: { id: application.id } });
}

export async function submitApplication(applicantId: string, id: string) {
  const application = await assertEditable(applicantId, id);

  const errors = validateSubmitReadiness({
    droneId: application.droneId,
    activityType: application.activityType,
    flightDate: application.flightDate,
    flightTimeFrom: application.flightTimeFrom,
    flightTimeTo: application.flightTimeTo,
    maxAltitudeM: application.maxAltitudeM,
  });
  throwIfInvalid(errors);

  // Phase 5.5: بدون محدوده پرواز، Geographic Matching امکان‌پذیر نیست؛ Submit را رد کن.
  const flightArea = await prisma.flightArea.findUnique({ where: { applicationId: id } });
  if (!flightArea) {
    throw new AppError(
      422,
      'FLIGHT_AREA_REQUIRED',
      'قبل از ارسال درخواست، باید محدوده پرواز را روی نقشه رسم و ذخیره کنید.',
    );
  }

  await prisma.licenseApplication.update({
    where: { id: application.id },
    data: {
      status: 'SUBMITTED',
      submittedAt: new Date(),
    },
  });

  // Phase 5.5: بلافاصله پس از Submit، شرکت‌های واجد شرایط پیدا و Dispatch ایجاد می‌شود.
  await dispatchApplication(application.id, flightArea.geometry);

  return getApplicationById(applicantId, application.id);
}
