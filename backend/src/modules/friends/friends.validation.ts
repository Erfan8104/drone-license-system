import { AppError } from '../../middlewares/error.middleware';

export interface FieldError {
  field: string;
  message: string;
}

const NATIONAL_ID_REGEX = /^\d{10}$/;
const PHONE_REGEX = /^09\d{9}$/;

export function validateFriendInput(body: Record<string, unknown>, isUpdate = false): FieldError[] {
  const errors: FieldError[] = [];
  const { firstName, lastName, nationalId, birthDate, phone, address } = body;

  if (!isUpdate || firstName !== undefined) {
    if (typeof firstName !== 'string' || firstName.trim().length < 2) {
      errors.push({ field: 'firstName', message: 'نام باید حداقل ۲ کاراکتر باشد.' });
    }
  }
  if (!isUpdate || lastName !== undefined) {
    if (typeof lastName !== 'string' || lastName.trim().length < 2) {
      errors.push({ field: 'lastName', message: 'نام خانوادگی باید حداقل ۲ کاراکتر باشد.' });
    }
  }
  if (!isUpdate || nationalId !== undefined) {
    if (typeof nationalId !== 'string' || !NATIONAL_ID_REGEX.test(nationalId.trim())) {
      errors.push({ field: 'nationalId', message: 'کد ملی باید ۱۰ رقم باشد.' });
    }
  }
  if (!isUpdate || birthDate !== undefined) {
    const date = typeof birthDate === 'string' ? new Date(birthDate) : null;
    if (!date || Number.isNaN(date.getTime())) {
      errors.push({ field: 'birthDate', message: 'تاریخ تولد معتبر نیست.' });
    } else if (date.getTime() > Date.now()) {
      errors.push({ field: 'birthDate', message: 'تاریخ تولد نمی‌تواند در آینده باشد.' });
    }
  }
  if (!isUpdate || phone !== undefined) {
    if (typeof phone !== 'string' || !PHONE_REGEX.test(phone.trim())) {
      errors.push({ field: 'phone', message: 'شماره همراه معتبر نیست (مثال: 09xxxxxxxxx).' });
    }
  }
  if (address !== undefined && address !== null && address !== '') {
    if (typeof address !== 'string' || address.trim().length < 5) {
      errors.push({ field: 'address', message: 'آدرس معتبر نیست.' });
    }
  }

  return errors;
}

export function throwIfInvalid(errors: FieldError[]): void {
  if (errors.length > 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'اطلاعات ورودی نامعتبر است.', errors);
  }
}
