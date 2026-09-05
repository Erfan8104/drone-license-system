import { NextFunction, Request, Response } from 'express';
import { AppError } from './error.middleware';
import { verifyToken } from '../utils/jwt';

// افزودن نوع user به Request برای TypeScript
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: { userId: string; role: string; companyId?: string | null };
    }
  }
}

export function authMiddleware(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    throw new AppError(401, 'UNAUTHORIZED', 'برای دسترسی به این بخش باید وارد شوید.');
  }

  const token = header.substring('Bearer '.length);

  try {
    const payload = verifyToken(token);
    req.user = { userId: payload.userId, role: payload.role, companyId: payload.companyId ?? null };
    next();
  } catch {
    throw new AppError(401, 'INVALID_TOKEN', 'توکن نامعتبر یا منقضی شده است.');
  }
}

export function roleMiddleware(allowedRoles: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new AppError(401, 'UNAUTHORIZED', 'برای دسترسی به این بخش باید وارد شوید.');
    }
    if (!allowedRoles.includes(req.user.role)) {
      throw new AppError(403, 'FORBIDDEN', 'شما دسترسی لازم برای این عملیات را ندارید.');
    }
    next();
  };
}

// Phase 5.5: تضمین می‌کند کاربر COMPANY واقعاً به یک Company متصل است.
// (هرگز companyId را از body/params نمی‌گیریم؛ همیشه از req.user که از JWT استخراج شده.)
export function requireCompanyContext(req: Request, _res: Response, next: NextFunction) {
  if (!req.user?.companyId) {
    throw new AppError(403, 'COMPANY_NOT_FOUND', 'حساب کاربری شما به هیچ شرکتی متصل نیست.');
  }
  next();
}
