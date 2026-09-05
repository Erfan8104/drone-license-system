import { AppError } from '../../middlewares/error.middleware';
import { POLYGON_ISSUE_MESSAGES, validatePolygon } from '../../utils/geometry';

export interface FieldError {
  field: string;
  message: string;
}

export function validateProfileInput(body: Record<string, unknown>): FieldError[] {
  const errors: FieldError[] = [];
  const { name, phone, email, address, description } = body;

  if (name !== undefined && (typeof name !== 'string' || name.trim().length < 2)) {
    errors.push({ field: 'name', message: 'نام شرکت باید حداقل ۲ کاراکتر باشد.' });
  }
  if (phone !== undefined && typeof phone !== 'string') {
    errors.push({ field: 'phone', message: 'شماره تماس نامعتبر است.' });
  }
  if (email !== undefined && email !== null && typeof email !== 'string') {
    errors.push({ field: 'email', message: 'ایمیل نامعتبر است.' });
  }
  if (address !== undefined && typeof address !== 'string') {
    errors.push({ field: 'address', message: 'آدرس نامعتبر است.' });
  }
  if (description !== undefined && typeof description !== 'string') {
    errors.push({ field: 'description', message: 'توضیحات نامعتبر است.' });
  }

  return errors;
}

export function validateServiceAreaInput(body: Record<string, unknown>): FieldError[] {
  const errors: FieldError[] = [];
  const { name, geometry, centerLat, centerLng } = body;

  if (typeof name !== 'string' || name.trim().length < 2) {
    errors.push({ field: 'name', message: 'نام محدوده فعالیت باید حداقل ۲ کاراکتر باشد.' });
  }

  const issue = validatePolygon(geometry);
  if (issue) {
    errors.push({ field: 'geometry', message: POLYGON_ISSUE_MESSAGES[issue] });
  }

  if (typeof centerLat !== 'number' || centerLat < -90 || centerLat > 90) {
    errors.push({ field: 'centerLat', message: 'عرض جغرافیایی مرکز نامعتبر است.' });
  }

  if (typeof centerLng !== 'number' || centerLng < -180 || centerLng > 180) {
    errors.push({ field: 'centerLng', message: 'طول جغرافیایی مرکز نامعتبر است.' });
  }

  return errors;
}

export function validateRejectInput(body: Record<string, unknown>): FieldError[] {
  const errors: FieldError[] = [];
  const { reason } = body;

  if (typeof reason !== 'string' || reason.trim().length < 5) {
    errors.push({ field: 'reason', message: 'دلیل رد باید حداقل ۵ کاراکتر باشد.' });
  }

  return errors;
}

// Phase 6
export function validateServiceAreaStatusInput(body: Record<string, unknown>): FieldError[] {
  const errors: FieldError[] = [];
  const { status } = body;

  if (status !== 'ACTIVE' && status !== 'INACTIVE') {
    errors.push({ field: 'status', message: 'وضعیت محدوده فعالیت نامعتبر است.' });
  }

  return errors;
}

export function throwIfInvalid(errors: FieldError[]): void {
  if (errors.length > 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'اطلاعات ورودی نامعتبر است.', errors);
  }
}
