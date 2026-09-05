import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';

export interface JwtPayload {
  userId: string;
  role: string;
  // Phase 5.5: برای کاربران با نقش COMPANY، شناسه شرکت متصل در توکن نگه داشته می‌شود
  // تا در هر Request بدون Query اضافه در دسترس باشد. این مقدار همیشه توسط Backend
  // (در زمان صدور توکن) تعیین می‌شود و هرگز از ورودی کاربر گرفته نمی‌شود.
  companyId?: string | null;
}

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  } as SignOptions);
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, env.jwtSecret) as JwtPayload;
}
