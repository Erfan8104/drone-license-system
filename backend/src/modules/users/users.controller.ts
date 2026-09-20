import { Request, Response } from 'express';
import * as usersService from './users.service';
import {
  throwIfInvalid,
  validateChangePasswordInput,
  validateProfileInput,
} from './users.validation';

export async function getProfile(req: Request, res: Response) {
  const userId = req.user!.userId;
  const data = await usersService.getMyProfile(userId);

  res.status(200).json({
    success: true,
    data,
    message: 'اطلاعات پروفایل دریافت شد.',
  });
}

export async function updateProfile(req: Request, res: Response) {
  const errors = validateProfileInput(req.body);
  throwIfInvalid(errors);

  const userId = req.user!.userId;
  const { nationalId, address, city, postalCode } = req.body;

  const profile = await usersService.upsertMyProfile(userId, {
    nationalId,
    address,
    city,
    postalCode,
  });

  res.status(200).json({
    success: true,
    data: { profile },
    message: 'پروفایل با موفقیت به‌روزرسانی شد.',
  });
}

// Phase 2 (پنل شرکت) — تغییر رمز عبور؛ برای همهٔ نقش‌ها کاربرد دارد.
export async function changePassword(req: Request, res: Response) {
  const errors = validateChangePasswordInput(req.body);
  throwIfInvalid(errors);

  const userId = req.user!.userId;
  const { currentPassword, newPassword } = req.body;

  await usersService.changeMyPassword(userId, currentPassword, newPassword);

  res.status(200).json({
    success: true,
    data: null,
    message: 'رمز عبور با موفقیت تغییر کرد.',
  });
}
