import { AppError } from '../../middlewares/error.middleware';

export interface FieldError {
  field: string;
  message: string;
}

export function validateDroneInput(body: Record<string, unknown>, isUpdate = false): FieldError[] {
  const errors: FieldError[] = [];
  const { model, serialNumber, manufacturer, weightKg, maxAltitudeM } = body;

  if (!isUpdate || model !== undefined) {
    if (typeof model !== 'string' || model.trim().length < 2) {
      errors.push({ field: 'model', message: 'مدل پهپاد باید حداقل ۲ کاراکتر باشد.' });
    }
  }
  if (!isUpdate || serialNumber !== undefined) {
    if (typeof serialNumber !== 'string' || serialNumber.trim().length < 3) {
      errors.push({ field: 'serialNumber', message: 'شماره سریال معتبر نیست.' });
    }
  }
  if (!isUpdate || manufacturer !== undefined) {
    if (typeof manufacturer !== 'string' || manufacturer.trim().length < 2) {
      errors.push({ field: 'manufacturer', message: 'نام سازنده معتبر نیست.' });
    }
  }
  if (!isUpdate || weightKg !== undefined) {
    if (typeof weightKg !== 'number' || weightKg <= 0) {
      errors.push({ field: 'weightKg', message: 'وزن پهپاد باید عددی بزرگ‌تر از صفر باشد.' });
    }
  }
  if (!isUpdate || maxAltitudeM !== undefined) {
    if (typeof maxAltitudeM !== 'number' || maxAltitudeM <= 0) {
      errors.push({ field: 'maxAltitudeM', message: 'حداکثر ارتفاع باید عددی بزرگ‌تر از صفر باشد.' });
    }
  }

  return errors;
}

export function throwIfInvalid(errors: FieldError[]): void {
  if (errors.length > 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'اطلاعات ورودی نامعتبر است.', errors);
  }
}
