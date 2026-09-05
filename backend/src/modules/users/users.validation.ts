import { AppError } from '../../middlewares/error.middleware';

export interface FieldError {
  field: string;
  message: string;
}

export function validateProfileInput(body: Record<string, unknown>): FieldError[] {
  const errors: FieldError[] = [];
  const { nationalId, address, city, postalCode } = body;

  if (nationalId !== undefined && nationalId !== null) {
    if (typeof nationalId !== 'string' || !/^\d{10}$/.test(nationalId)) {
      errors.push({ field: 'nationalId', message: 'کد ملی باید ۱۰ رقم باشد.' });
    }
  }
  if (address !== undefined && address !== null && typeof address !== 'string') {
    errors.push({ field: 'address', message: 'آدرس نامعتبر است.' });
  }
  if (city !== undefined && city !== null && typeof city !== 'string') {
    errors.push({ field: 'city', message: 'نام شهر نامعتبر است.' });
  }
  if (postalCode !== undefined && postalCode !== null) {
    if (typeof postalCode !== 'string' || !/^\d{10}$/.test(postalCode)) {
      errors.push({ field: 'postalCode', message: 'کد پستی باید ۱۰ رقم باشد.' });
    }
  }

  return errors;
}

export function throwIfInvalid(errors: FieldError[]): void {
  if (errors.length > 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'اطلاعات ورودی نامعتبر است.', errors);
  }
}
