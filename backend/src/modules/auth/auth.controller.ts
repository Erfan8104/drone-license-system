import { Request, Response } from 'express';
import * as authService from './auth.service';
import {
  throwIfInvalid,
  validateCompanyRegisterInput,
  validateLoginInput,
  validateRegisterInput,
} from './auth.validation';

export async function register(req: Request, res: Response) {
  const errors = validateRegisterInput(req.body);
  throwIfInvalid(errors);

  const { email, password, fullName, phone } = req.body;
  const result = await authService.registerUser({ email, password, fullName, phone });

  res.status(201).json({
    success: true,
    data: result,
    message: 'ثبت‌نام با موفقیت انجام شد.',
  });
}

// Phase 5.5: ثبت‌نام شرکت (User با نقش COMPANY + Company با وضعیت PENDING)
export async function registerCompany(req: Request, res: Response) {
  const errors = validateCompanyRegisterInput(req.body);
  throwIfInvalid(errors);

  const {
    email,
    password,
    fullName,
    phone,
    companyName,
    registrationNumber,
    nationalId,
    companyPhone,
    companyEmail,
    address,
    description,
  } = req.body;

  const result = await authService.registerCompany({
    email,
    password,
    fullName,
    phone,
    companyName,
    registrationNumber,
    nationalId,
    companyPhone,
    companyEmail,
    address,
    description,
  });

  res.status(201).json({
    success: true,
    data: { user: result.user, company: result.company, token: result.token },
    message:
      'ثبت‌نام شرکت با موفقیت انجام شد. حساب شما تا زمان تأیید مدیر سیستم در وضعیت «در انتظار تأیید» خواهد بود.',
  });
}

export async function login(req: Request, res: Response) {
  const errors = validateLoginInput(req.body);
  throwIfInvalid(errors);

  const { email, password } = req.body;
  const result = await authService.loginUser({ email, password });

  res.status(200).json({
    success: true,
    data: result,
    message: 'ورود با موفقیت انجام شد.',
  });
}

export async function me(req: Request, res: Response) {
  // req.user توسط authMiddleware تزریق می‌شود
  const userId = req.user!.userId;
  const user = await authService.getUserById(userId);

  res.status(200).json({
    success: true,
    data: { user },
    message: 'اطلاعات کاربر دریافت شد.',
  });
}
