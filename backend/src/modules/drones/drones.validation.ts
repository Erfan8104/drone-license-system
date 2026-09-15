import { AppError } from '../../middlewares/error.middleware';

export interface FieldError {
  field: string;
  message: string;
}

const VALID_DRONE_TYPES = [
  'QUADCOPTER_RECREATIONAL',
  'QUADCOPTER_COMMERCIAL',
  'FIXED_WING',
  'HELICOPTER',
  'VTOL',
  'OTHER',
];

export function validateDroneInput(body: Record<string, unknown>, isUpdate = false): FieldError[] {
  const errors: FieldError[] = [];
  const {
    droneType,
    model,
    serialNumber,
    bodySerialNumber,
    controllerSerialNumber,
    registrationNumber,
    manufacturer,
    weightKg,
    maxAltitudeM,
    rangeKm,
  } = body;

  if (!isUpdate || droneType !== undefined) {
    if (typeof droneType !== 'string' || !VALID_DRONE_TYPES.includes(droneType)) {
      errors.push({ field: 'droneType', message: 'نوع پهپاد معتبر نیست.' });
    }
  }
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
  if (!isUpdate || bodySerialNumber !== undefined) {
    if (typeof bodySerialNumber !== 'string' || bodySerialNumber.trim().length < 3) {
      errors.push({ field: 'bodySerialNumber', message: 'شماره سریال بدنه معتبر نیست.' });
    }
  }
  if (!isUpdate || controllerSerialNumber !== undefined) {
    if (typeof controllerSerialNumber !== 'string' || controllerSerialNumber.trim().length < 3) {
      errors.push({ field: 'controllerSerialNumber', message: 'شماره سریال کنترلر معتبر نیست.' });
    }
  }
  if (
    registrationNumber !== undefined &&
    registrationNumber !== null &&
    registrationNumber !== ''
  ) {
    if (typeof registrationNumber !== 'string' || registrationNumber.trim().length < 3) {
      errors.push({ field: 'registrationNumber', message: 'شماره ثبت معتبر نیست.' });
    }
  }
  if (!isUpdate || manufacturer !== undefined) {
    if (typeof manufacturer !== 'string' || manufacturer.trim().length < 2) {
      errors.push({ field: 'manufacturer', message: 'نام سازنده معتبر نیست.' });
    }
  }
  if (!isUpdate || weightKg !== undefined) {
    if (typeof weightKg !== 'number' || Number.isNaN(weightKg) || weightKg <= 0) {
      errors.push({ field: 'weightKg', message: 'وزن پهپاد باید عددی بزرگ‌تر از صفر باشد.' });
    }
  }
  if (!isUpdate || maxAltitudeM !== undefined) {
    if (typeof maxAltitudeM !== 'number' || Number.isNaN(maxAltitudeM) || maxAltitudeM <= 0) {
      errors.push({
        field: 'maxAltitudeM',
        message: 'حداکثر ارتفاع باید عددی بزرگ‌تر از صفر باشد.',
      });
    }
  }
  if (rangeKm !== undefined && rangeKm !== null && rangeKm !== '') {
    if (typeof rangeKm !== 'number' || Number.isNaN(rangeKm) || rangeKm <= 0) {
      errors.push({ field: 'rangeKm', message: 'برد عملیاتی باید عددی بزرگ‌تر از صفر باشد.' });
    }
  }

  return errors;
}

export function throwIfInvalid(errors: FieldError[]): void {
  if (errors.length > 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'اطلاعات ورودی نامعتبر است.', errors);
  }
}
