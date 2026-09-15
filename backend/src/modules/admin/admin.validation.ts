import { AppError } from '../../middlewares/error.middleware';
import { POLYGON_ISSUE_MESSAGES, validatePolygon } from '../../utils/geometry';

export interface FieldError {
  field: string;
  message: string;
}

export function throwIfInvalid(errors: FieldError[]): void {
  if (errors.length > 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'اطلاعات ورودی نامعتبر است.', errors);
  }
}

const COMPANY_STATUSES = ['PENDING', 'ACTIVE', 'SUSPENDED', 'REJECTED'] as const;
export type CompanyStatusValue = (typeof COMPANY_STATUSES)[number];

export const COMPANY_STATUS_TRANSITIONS: Record<CompanyStatusValue, CompanyStatusValue[]> = {
  PENDING: ['ACTIVE', 'REJECTED'],
  ACTIVE: ['SUSPENDED', 'REJECTED'],
  SUSPENDED: ['ACTIVE'],
  REJECTED: [],
};

export function isValidCompanyStatusTransition(
  from: CompanyStatusValue,
  to: CompanyStatusValue,
): boolean {
  return COMPANY_STATUS_TRANSITIONS[from]?.includes(to) ?? false;
}

export interface PaginationParams {
  page: number;
  pageSize: number;
}

export function parsePagination(query: Record<string, unknown>): PaginationParams {
  const page = Math.max(1, parseInt(String(query.page ?? '1'), 10) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(String(query.pageSize ?? '20'), 10) || 20));
  return { page, pageSize };
}

export function validateCompanyStatusInput(body: Record<string, unknown>): FieldError[] {
  const errors: FieldError[] = [];
  const { status, reason } = body;

  if (typeof status !== 'string' || !COMPANY_STATUSES.includes(status as CompanyStatusValue)) {
    errors.push({ field: 'status', message: 'وضعیت وارد شده نامعتبر است.' });
  }

  if (reason !== undefined && reason !== null && typeof reason !== 'string') {
    errors.push({ field: 'reason', message: 'دلیل باید متن باشد.' });
  }

  return errors;
}

export function validateCompanyStatusFilter(value: unknown): CompanyStatusValue | undefined {
  if (typeof value !== 'string') return undefined;
  return COMPANY_STATUSES.includes(value as CompanyStatusValue)
    ? (value as CompanyStatusValue)
    : undefined;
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

export function validateServiceAreaStatusInput(body: Record<string, unknown>): FieldError[] {
  const errors: FieldError[] = [];
  if (body.status !== 'ACTIVE' && body.status !== 'INACTIVE') {
    errors.push({ field: 'status', message: 'وضعیت محدوده فعالیت نامعتبر است.' });
  }
  return errors;
}

// ===================== Users (Admin management) =====================

const USER_ROLES = ['APPLICANT', 'EXPERT', 'ADMIN', 'COMPANY'] as const;
export type UserRoleValue = (typeof USER_ROLES)[number];

export function validateUserRoleFilter(value: unknown): UserRoleValue | undefined {
  if (typeof value !== 'string') return undefined;
  return USER_ROLES.includes(value as UserRoleValue) ? (value as UserRoleValue) : undefined;
}

export function validateUserActiveFilter(value: unknown): boolean | undefined {
  if (value === 'true') return true;
  if (value === 'false') return false;
  return undefined;
}

export function validateUserStatusInput(body: Record<string, unknown>): FieldError[] {
  const errors: FieldError[] = [];
  const { isActive, reason } = body;

  if (typeof isActive !== 'boolean') {
    errors.push({
      field: 'isActive',
      message: 'وضعیت فعال/غیرفعال باید مقدار true یا false باشد.',
    });
  }

  if (reason !== undefined && reason !== null && typeof reason !== 'string') {
    errors.push({ field: 'reason', message: 'دلیل باید متن باشد.' });
  }

  return errors;
}

// ===================== Drones (Admin verification) =====================

const DRONE_VERIFICATION_STATUSES = ['PENDING', 'VERIFIED', 'REJECTED'] as const;
export type DroneVerificationStatusValue = (typeof DRONE_VERIFICATION_STATUSES)[number];

const DRONE_TYPES = [
  'QUADCOPTER_RECREATIONAL',
  'QUADCOPTER_COMMERCIAL',
  'FIXED_WING',
  'HELICOPTER',
  'VTOL',
  'OTHER',
] as const;
export type DroneTypeValue = (typeof DRONE_TYPES)[number];

export function validateDroneVerificationStatusFilter(
  value: unknown,
): DroneVerificationStatusValue | undefined {
  if (typeof value !== 'string') return undefined;
  return DRONE_VERIFICATION_STATUSES.includes(value as DroneVerificationStatusValue)
    ? (value as DroneVerificationStatusValue)
    : undefined;
}

export function validateDroneTypeFilter(value: unknown): DroneTypeValue | undefined {
  if (typeof value !== 'string') return undefined;
  return DRONE_TYPES.includes(value as DroneTypeValue) ? (value as DroneTypeValue) : undefined;
}

// Phase 7 — برای رد کردن پهپاد، ذکر دلیل الزامی است تا مالک بداند چه چیزی را باید اصلاح کند.
export function validateDroneVerificationInput(body: Record<string, unknown>): FieldError[] {
  const errors: FieldError[] = [];
  const { status, reason } = body;

  if (
    typeof status !== 'string' ||
    !DRONE_VERIFICATION_STATUSES.includes(status as DroneVerificationStatusValue)
  ) {
    errors.push({ field: 'status', message: 'وضعیت تأیید پهپاد نامعتبر است.' });
  }

  if (status === 'REJECTED' && (typeof reason !== 'string' || reason.trim().length < 3)) {
    errors.push({
      field: 'reason',
      message: 'برای رد کردن پهپاد، ذکر دلیل (حداقل ۳ کاراکتر) الزامی است.',
    });
  }

  if (reason !== undefined && reason !== null && typeof reason !== 'string') {
    errors.push({ field: 'reason', message: 'دلیل باید متن باشد.' });
  }

  return errors;
}
