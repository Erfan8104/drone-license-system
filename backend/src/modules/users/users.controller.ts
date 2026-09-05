import { Request, Response } from 'express';
import * as usersService from './users.service';
import { throwIfInvalid, validateProfileInput } from './users.validation';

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
