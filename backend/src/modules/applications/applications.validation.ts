import { AppError } from '../../middlewares/error.middleware';

export interface FieldError {
  field: string;
  message: string;
}

const ACTIVITY_TYPES = [
  'AERIAL_PHOTOGRAPHY',
  'AGRICULTURE',
  'SURVEYING',
  'INSPECTION',
  'FILMING',
  'RECREATIONAL',
  'OTHER',
];

// Validation مربوط به ایجاد/ویرایش DRAFT: فیلدها اختیاری هستند (چون Draft می‌تواند ناقص باشد).
export function validateDraftInput(body: Record<string, unknown>): FieldError[] {
  const errors: FieldError[] = [];
  const { droneId, activityType, maxAltitudeM, teamMemberIds, flightProvince, flightCity } = body;

  if (droneId !== undefined && (typeof droneId !== 'string' || droneId.trim().length === 0)) {
    errors.push({ field: 'droneId', message: 'شناسه پهپاد نامعتبر است.' });
  }

  if (activityType !== undefined && !ACTIVITY_TYPES.includes(activityType as string)) {
    errors.push({ field: 'activityType', message: 'نوع فعالیت نامعتبر است.' });
  }

  if (maxAltitudeM !== undefined) {
    const value = Number(maxAltitudeM);
    if (Number.isNaN(value) || value <= 0 || value > 120) {
      errors.push({ field: 'maxAltitudeM', message: 'ارتفاع پرواز باید بین ۱ تا ۱۲۰ متر باشد.' });
    }
  }

  for (const [field, value] of [
    ['flightProvince', flightProvince],
    ['flightCity', flightCity],
  ] as const) {
    if (value !== undefined && (typeof value !== 'string' || value.trim().length === 0)) {
      errors.push({ field, message: 'نام شهر یا استان نامعتبر است.' });
    }
  }

  // هم‌تیمی‌ها اختیاری هستند؛ در صورت ارسال، باید آرایه‌ای از شناسه‌های رشته‌ای باشند.
  if (teamMemberIds !== undefined) {
    const isValidArray =
      Array.isArray(teamMemberIds) &&
      teamMemberIds.every((id) => typeof id === 'string' && id.trim().length > 0);

    if (!isValidArray) {
      errors.push({ field: 'teamMemberIds', message: 'لیست هم‌تیمی‌ها نامعتبر است.' });
    }
  }

  return errors;
}

// Validation مربوط به Submit: تمام فیلدهای الزامی باید کامل باشند.
export function validateSubmitReadiness(app: {
  droneId: string | null;
  activityType: string | null;
  flightDate: string | null;
  flightTimeFrom: string | null;
  flightTimeTo: string | null;
  maxAltitudeM: number | null;
  flightProvince: string | null;
  flightCity: string | null;
}): FieldError[] {
  const errors: FieldError[] = [];

  if (!app.droneId) errors.push({ field: 'droneId', message: 'انتخاب پهپاد الزامی است.' });
  if (!app.activityType)
    errors.push({ field: 'activityType', message: 'انتخاب نوع فعالیت الزامی است.' });
  if (!app.flightDate) errors.push({ field: 'flightDate', message: 'تاریخ پرواز الزامی است.' });
  if (!app.flightTimeFrom)
    errors.push({ field: 'flightTimeFrom', message: 'ساعت شروع پرواز الزامی است.' });
  if (!app.flightTimeTo)
    errors.push({ field: 'flightTimeTo', message: 'ساعت پایان پرواز الزامی است.' });
  if (!app.maxAltitudeM)
    errors.push({ field: 'maxAltitudeM', message: 'ارتفاع پرواز الزامی است.' });
  if (!app.flightProvince?.trim())
    errors.push({ field: 'flightProvince', message: 'استان محل اجرای عملیات الزامی است.' });
  if (!app.flightCity?.trim())
    errors.push({ field: 'flightCity', message: 'شهر محل اجرای عملیات الزامی است.' });

  // توجه: انتخاب هم‌تیمی الزامی نیست؛ اگر بخواهی اجباری شود،
  // اینجا یک شرط برای حداقل یک عضو تیم اضافه کن.

  return errors;
}

export function throwIfInvalid(errors: FieldError[]): void {
  if (errors.length > 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'اطلاعات ورودی نامعتبر است.', errors);
  }
}
