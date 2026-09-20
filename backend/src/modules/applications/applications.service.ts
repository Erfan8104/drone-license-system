import { prisma } from '../../config/prisma';
import { AppError } from '../../middlewares/error.middleware';
import { throwIfInvalid, validateSubmitReadiness } from './applications.validation';
import { dispatchApplication } from './dispatch.service';
import { ActivityType } from '@prisma/client';

export interface DraftInput {
  droneId?: string;
  activityType?: string;
  description?: string;
  flightDate?: string;
  flightTimeFrom?: string;
  flightTimeTo?: string;
  maxAltitudeM?: number;
  flightProvince?: string;
  flightCity?: string;
  teamMemberIds?: string[];
  permitDocumentUrl?: string;
  permitOrganizationName?: string;
  nationalCardDocumentUrl?: string;
  activityLicenseDocumentUrl?: string;
}

export interface CreateApplicationInput {
  userId: string;
  droneId: string;
  activityType: ActivityType;
  flightDate: string;
  flightTimeFrom: string;
  flightTimeTo: string;
  maxAltitudeM: number;
  description?: string;
  applicantCity?: string;
  applicantPostalCode?: string;
  applicantAddress?: string;
  flightProvince?: string;
  flightCity?: string;
  teamMemberIds?: string[];
  permitDocumentUrl?: string;
  permitOrganizationName?: string;
  nationalCardDocumentUrl?: string;
  activityLicenseDocumentUrl?: string;
  flightArea?: {
    geometry: any;
    centerLat: number;
    centerLng: number;
  };
}

// شامل استاندارد هم‌تیمی‌ها برای نمایش کامل در فرانت (فرم بازبینی، ویرایش و ...)
const teamMembersInclude = {
  teamMembers: {
    include: {
      friend: { include: { images: true } },
    },
  },
} as const;

// اطمینان از این‌که پهپاد متعلق به همان متقاضی است.
async function assertDroneOwnership(userId: string, droneId: string) {
  const drone = await prisma.drone.findFirst({ where: { id: droneId, ownerId: userId } });
  if (!drone) {
    throw new AppError(404, 'DRONE_NOT_FOUND', 'پهپاد یافت نشد یا متعلق به شما نیست.');
  }
  return drone;
}

// اطمینان از این‌که تمام دوستان انتخاب‌شده متعلق به همان متقاضی هستند.
async function assertFriendsOwnership(userId: string, friendIds: string[]) {
  if (friendIds.length === 0) return;

  const uniqueIds = Array.from(new Set(friendIds));
  const friends = await prisma.friend.findMany({
    where: { id: { in: uniqueIds }, ownerId: userId },
    select: { id: true },
  });

  if (friends.length !== uniqueIds.length) {
    throw new AppError(
      404,
      'FRIEND_NOT_FOUND',
      'یک یا چند هم‌تیمی انتخاب‌شده یافت نشد یا متعلق به شما نیست.',
    );
  }
}

export async function createLicenseApplication(data: CreateApplicationInput) {
  const teamMemberIds = data.teamMemberIds ?? [];
  if (teamMemberIds.length) {
    await assertFriendsOwnership(data.userId, teamMemberIds);
  }

  return await prisma.$transaction(async (tx) => {
    const application = await tx.licenseApplication.create({
      data: {
        userId: data.userId,
        droneId: data.droneId,
        activityType: data.activityType as never,
        flightDate: data.flightDate,
        flightTimeFrom: data.flightTimeFrom,
        flightTimeTo: data.flightTimeTo,
        maxAltitudeM: data.maxAltitudeM ?? 120,
        description: data.description,
        applicantCity: data.applicantCity,
        applicantPostalCode: data.applicantPostalCode,
        applicantAddress: data.applicantAddress,
        flightProvince: data.flightProvince,
        flightCity: data.flightCity,
        permitDocumentUrl: data.permitDocumentUrl,
        permitOrganizationName: data.permitOrganizationName,
        nationalCardDocumentUrl: data.nationalCardDocumentUrl,
        activityLicenseDocumentUrl: data.activityLicenseDocumentUrl,
        status: 'SUBMITTED',
        teamMembers: teamMemberIds.length
          ? { create: teamMemberIds.map((friendId) => ({ friendId })) }
          : undefined,
      },
    });

    if (data.flightArea) {
      await tx.flightArea.create({
        data: {
          applicationId: application.id,
          geometry: data.flightArea.geometry,
          centerLat: data.flightArea.centerLat,
          centerLng: data.flightArea.centerLng,
        },
      });
    }

    return application;
  });
}

// فقط درخواست‌های DRAFT یا NEEDS_CORRECTION قابل ویرایش هستند.
async function assertEditable(userId: string, applicationId: string) {
  const application = await prisma.licenseApplication.findFirst({
    where: { id: applicationId, userId },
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

export async function listMyApplications(userId: string) {
  return prisma.licenseApplication.findMany({
    where: { userId },
    include: {
      drone: { select: { id: true, model: true, serialNumber: true } },
      approvedCompany: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getApplicationById(userId: string, id: string) {
  const application = await prisma.licenseApplication.findFirst({
    where: { id, userId },
    include: {
      drone: true,
      user: {
        select: {
          fullName: true,
          email: true,
          phone: true,
          applicantProfile: true,
        },
      },
      approvedCompany: { select: { id: true, name: true } },
      flightArea: true,
      ...teamMembersInclude,
    },
  });
  if (!application) {
    throw new AppError(404, 'APPLICATION_NOT_FOUND', 'درخواست یافت نشد.');
  }
  return application;
}

export async function createDraft(userId: string, input: DraftInput) {
  if (input.droneId) {
    await assertDroneOwnership(userId, input.droneId);
  }

  const teamMemberIds = input.teamMemberIds ?? [];
  if (teamMemberIds.length) {
    await assertFriendsOwnership(userId, teamMemberIds);
  }

  return prisma.licenseApplication.create({
    data: {
      userId,
      droneId: input.droneId!,
      activityType: input.activityType as never,
      description: input.description,
      flightDate: input.flightDate,
      flightTimeFrom: input.flightTimeFrom,
      flightTimeTo: input.flightTimeTo,
      maxAltitudeM: input.maxAltitudeM,
      flightProvince: input.flightProvince,
      flightCity: input.flightCity,
      permitDocumentUrl: input.permitDocumentUrl,
      permitOrganizationName: input.permitOrganizationName,
      nationalCardDocumentUrl: input.nationalCardDocumentUrl,
      activityLicenseDocumentUrl: input.activityLicenseDocumentUrl,
      status: 'DRAFT',
      teamMembers: teamMemberIds.length
        ? { create: teamMemberIds.map((friendId) => ({ friendId })) }
        : undefined,
    },
    include: teamMembersInclude,
  });
}

export async function updateDraft(userId: string, id: string, input: DraftInput) {
  const application = await assertEditable(userId, id);

  if (input.droneId) {
    await assertDroneOwnership(userId, input.droneId);
  }

  // undefined یعنی «دست نزن»؛ آرایه (حتی خالی) یعنی «کل لیست را با این جایگزین کن».
  const teamMemberIds = input.teamMemberIds;
  if (teamMemberIds !== undefined && teamMemberIds.length) {
    await assertFriendsOwnership(userId, teamMemberIds);
  }

  return prisma.licenseApplication.update({
    where: { id: application.id },
    data: {
      droneId: input.droneId,
      activityType: input.activityType as never,
      description: input.description,
      flightDate: input.flightDate,
      flightTimeFrom: input.flightTimeFrom,
      flightTimeTo: input.flightTimeTo,
      maxAltitudeM: input.maxAltitudeM,
      flightProvince: input.flightProvince,
      flightCity: input.flightCity,
      permitDocumentUrl: input.permitDocumentUrl,
      permitOrganizationName: input.permitOrganizationName,
      nationalCardDocumentUrl: input.nationalCardDocumentUrl,
      activityLicenseDocumentUrl: input.activityLicenseDocumentUrl,
      teamMembers:
        teamMemberIds !== undefined
          ? {
              deleteMany: {},
              create: teamMemberIds.map((friendId) => ({ friendId })),
            }
          : undefined,
    },
    include: teamMembersInclude,
  });
}

export async function deleteDraft(userId: string, id: string) {
  const application = await assertEditable(userId, id);
  await prisma.licenseApplication.delete({ where: { id: application.id } });
}

export async function submitApplication(userId: string, id: string) {
  const application = await assertEditable(userId, id);

  const errors = validateSubmitReadiness({
    droneId: application.droneId,
    activityType: application.activityType,
    flightDate: application.flightDate,
    flightTimeFrom: application.flightTimeFrom,
    flightTimeTo: application.flightTimeTo,
    maxAltitudeM: application.maxAltitudeM,
    flightProvince: application.flightProvince,
    flightCity: application.flightCity,
    permitDocumentUrl: application.permitDocumentUrl,
    permitOrganizationName: application.permitOrganizationName,
  });
  throwIfInvalid(errors);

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
    },
  });

  await dispatchApplication(application.id, flightArea.geometry);

  return getApplicationById(userId, application.id);
}
