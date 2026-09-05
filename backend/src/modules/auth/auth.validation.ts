import { AppError } from '../../middlewares/error.middleware';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface FieldError {
  field: string;
  message: string;
}

export function validateRegisterInput(body: Record<string, unknown>): FieldError[] {
  const errors: FieldError[] = [];
  const { email, password, fullName } = body;

  if (typeof email !== 'string' || !EMAIL_REGEX.test(email)) {
    errors.push({ field: 'email', message: 'ایمیل معتبر نیست.' });
  }
  if (typeof password !== 'string' || password.length < 8) {
    errors.push({ field: 'password', message: 'رمز عبور باید حداقل ۸ کاراکتر باشد.' });
  }
  if (typeof fullName !== 'string' || fullName.trim().length < 3) {
    errors.push({ field: 'fullName', message: 'نام و نام‌خانوادگی باید حداقل ۳ کاراکتر باشد.' });
  }

  return errors;
}

export function validateLoginInput(body: Record<string, unknown>): FieldError[] {
  const errors: FieldError[] = [];
  const { email, password } = body;

  if (typeof email !== 'string' || !EMAIL_REGEX.test(email)) {
    errors.push({ field: 'email', message: 'ایمیل معتبر نیست.' });
  }
  if (typeof password !== 'string' || password.length === 0) {
    errors.push({ field: 'password', message: 'رمز عبور الزامی است.' });
  }

  return errors;
}

// Phase 5.5: اعتبارسنجی ثبت‌نام شرکت
export function validateCompanyRegisterInput(body: Record<string, unknown>): FieldError[] {
  const errors: FieldError[] = [...validateRegisterInput(body)];
  const { companyName, registrationNumber, nationalId } = body;

  if (typeof companyName !== 'string' || companyName.trim().length < 2) {
    errors.push({ field: 'companyName', message: 'نام شرکت باید حداقل ۲ کاراکتر باشد.' });
  }
  if (typeof registrationNumber !== 'string' || registrationNumber.trim().length < 3) {
    errors.push({ field: 'registrationNumber', message: 'شماره ثبت شرکت نامعتبر است.' });
  }
  if (typeof nationalId !== 'string' || nationalId.trim().length < 3) {
    errors.push({ field: 'nationalId', message: 'شناسه ملی شرکت نامعتبر است.' });
  }

  return errors;
}

export function throwIfInvalid(errors: FieldError[]): void {
  if (errors.length > 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'اطلاعات ورودی نامعتبر است.', errors);
  }
}
