import { AppError } from '../../middlewares/error.middleware';
import { POLYGON_ISSUE_MESSAGES, validatePolygon } from '../../utils/geometry';

export interface FieldError {
  field: string;
  message: string;
}

export function validateFlightAreaInput(body: Record<string, unknown>): FieldError[] {
  const errors: FieldError[] = [];
  const { geometry, centerLat, centerLng } = body;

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

export function throwIfInvalid(errors: FieldError[]): void {
  if (errors.length > 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'اطلاعات محدوده پرواز نامعتبر است.', errors);
  }
}
