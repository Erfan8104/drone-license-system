import { prisma } from '../../config/prisma';
import { AppError } from '../../middlewares/error.middleware';

export interface UpsertProfileInput {
  nationalId?: string;
  address?: string;
  city?: string;
  postalCode?: string;
}

export async function getMyProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { applicantProfile: true },
  });

  if (!user) {
    throw new AppError(404, 'USER_NOT_FOUND', 'کاربر یافت نشد.');
  }

  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    phone: user.phone,
    role: user.role,
    profile: user.applicantProfile,
  };
}

export async function upsertMyProfile(userId: string, input: UpsertProfileInput) {
  if (input.nationalId) {
    const existing = await prisma.applicantProfile.findUnique({
      where: { nationalId: input.nationalId },
    });
    if (existing && existing.userId !== userId) {
      throw new AppError(409, 'NATIONAL_ID_TAKEN', 'این کد ملی قبلاً ثبت شده است.');
    }
  }

  const profile = await prisma.applicantProfile.upsert({
    where: { userId },
    update: { ...input },
    create: { userId, ...input },
  });

  return profile;
}
