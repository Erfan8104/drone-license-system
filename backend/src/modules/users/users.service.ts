import bcrypt from 'bcrypt';
import { prisma } from '../../config/prisma';
import { AppError } from '../../middlewares/error.middleware';
import { AUDIT_ACTIONS, recordAudit } from '../../utils/audit';

const SALT_ROUNDS = 10;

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

// Phase 2 (پنل شرکت) — تغییر رمز عبور؛ برای همهٔ نقش‌ها (متقاضی/شرکت/کارشناس/ادمین) کاربرد دارد.
export async function changeMyPassword(
  userId: string,
  currentPassword: string,
  newPassword: string,
) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError(404, 'USER_NOT_FOUND', 'کاربر یافت نشد.');
  }

  const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isMatch) {
    throw new AppError(401, 'INVALID_CURRENT_PASSWORD', 'رمز عبور فعلی صحیح نیست.');
  }

  const newPasswordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);

  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: newPasswordHash },
  });

  await recordAudit(prisma, {
    actorUserId: userId,
    action: AUDIT_ACTIONS.PASSWORD_CHANGED,
    entityType: 'User',
    entityId: userId,
  });
}
