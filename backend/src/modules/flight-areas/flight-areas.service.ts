import { prisma } from '../../config/prisma';
import { AppError } from '../../middlewares/error.middleware';

export interface FlightAreaInput {
  geometry: unknown;
  centerLat: number;
  centerLng: number;
}

// بررسی این‌که درخواست متعلق به همان متقاضی است (بدون شرط وضعیت — برای GET کافی است)
async function assertApplicationOwnership(applicantId: string, applicationId: string) {
  const application = await prisma.licenseApplication.findFirst({
    where: { id: applicationId, applicantId },
  });
  if (!application) {
    throw new AppError(404, 'APPLICATION_NOT_FOUND', 'درخواست یافت نشد.');
  }
  return application;
}

// اطمینان از این‌که درخواست متعلق به همان متقاضی است و قابل ویرایش است
// (طبق Workflow: فقط قبل از ارسال نهایی می‌توان محدوده را تغییر داد).
async function assertApplicationEditable(applicantId: string, applicationId: string) {
  const application = await assertApplicationOwnership(applicantId, applicationId);
  if (!['DRAFT', 'NEEDS_CORRECTION'].includes(application.status)) {
    throw new AppError(
      422,
      'APPLICATION_NOT_EDITABLE',
      'فقط برای درخواست‌های پیش‌نویس یا نیازمند اصلاح می‌توان محدوده پرواز را تغییر داد.',
    );
  }
  return application;
}

export async function getFlightArea(applicantId: string, applicationId: string) {
  await assertApplicationOwnership(applicantId, applicationId);
  return prisma.flightArea.findUnique({ where: { applicationId } });
}

export async function upsertFlightArea(
  applicantId: string,
  applicationId: string,
  input: FlightAreaInput,
) {
  await assertApplicationEditable(applicantId, applicationId);

  return prisma.flightArea.upsert({
    where: { applicationId },
    create: {
      applicationId,
      geometry: input.geometry as never,
      centerLat: input.centerLat,
      centerLng: input.centerLng,
    },
    update: {
      geometry: input.geometry as never,
      centerLat: input.centerLat,
      centerLng: input.centerLng,
    },
  });
}

export async function deleteFlightArea(applicantId: string, applicationId: string) {
  await assertApplicationEditable(applicantId, applicationId);

  const existing = await prisma.flightArea.findUnique({ where: { applicationId } });
  if (!existing) {
    throw new AppError(404, 'FLIGHT_AREA_NOT_FOUND', 'محدوده پروازی برای این درخواست ثبت نشده است.');
  }

  await prisma.flightArea.delete({ where: { applicationId } });
}
