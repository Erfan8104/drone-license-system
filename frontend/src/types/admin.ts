import type { ApplicationStatus } from './application';
import type { Company, CompanyServiceArea, CompanyStatus } from './company';

export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResult<T> {
  items: T[];
  pagination: Pagination;
}

export interface AdminCompanyListItem extends Company {
  _count: { serviceAreas: number; dispatches: number };
}

export interface AdminCompanyUser {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  isActive: boolean;
}

export interface AdminCompanyDetail {
  company: Company & {
    users: AdminCompanyUser[];
    serviceAreas: CompanyServiceArea[];
  };
  stats: {
    serviceAreaCount: number;
    dispatchCount: number;
    approvedApplicationsCount: number;
    rejectedApplicationsCount: number;
  };
}

export interface AdminApplicationListItem {
  id: string;
  status: ApplicationStatus;
  createdAt: string;
  submittedAt: string | null;
  applicant: { id: string; fullName: string; email: string };
  approvedCompany: { id: string; name: string } | null;
  _count: { dispatches: number };
}

export interface AdminDashboardSummary {
  companies: {
    total: number;
    pending: number;
    active: number;
    suspended: number;
  };
  applications: {
    total: number;
    dispatched: number;
    approved: number;
    noCompanyFound: number;
  };
  // Phase 7 — آمار کاربران و پهپادها
  users: {
    total: number;
    active: number;
    inactive: number;
    byRole: {
      applicant: number;
      expert: number;
      admin: number;
      company: number;
    };
  };
  drones: {
    total: number;
    pending: number;
    verified: number;
    rejected: number;
  };
}

// ماتریس Transitionهای مجاز وضعیت شرکت (فقط برای UX Frontend؛ مرجع نهایی Backend است)
export const COMPANY_STATUS_TRANSITIONS: Record<CompanyStatus, CompanyStatus[]> = {
  PENDING: ['ACTIVE', 'REJECTED'],
  ACTIVE: ['SUSPENDED', 'REJECTED'],
  SUSPENDED: ['ACTIVE'],
  REJECTED: [],
};

// ===================== Phase 7 — کاربران (Admin management) =====================

export type UserRole = 'APPLICANT' | 'EXPERT' | 'ADMIN' | 'COMPANY';

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  APPLICANT: 'متقاضی',
  EXPERT: 'کارشناس',
  ADMIN: 'مدیر سیستم',
  COMPANY: 'شرکت',
};

export interface AdminUserListItem {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  company: { id: string; name: string } | null;
  _count: { drones: number; applications: number };
}

export interface AdminUserApplicantProfile {
  nationalId: string | null;
  address: string | null;
  city: string | null;
  postalCode: string | null;
}

export interface AdminUserDetail {
  user: {
    id: string;
    email: string;
    fullName: string;
    phone: string | null;
    role: UserRole;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    company: { id: string; name: string; status: CompanyStatus } | null;
    applicantProfile: AdminUserApplicantProfile | null;
  };
  stats: {
    droneCount: number;
    applicationCount: number;
  };
}

export interface AdminUserStatusResult {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  isActive: boolean;
}

// ===================== Phase 7 — پهپادها (Admin verification) =====================

export type DroneType =
  | 'QUADCOPTER_RECREATIONAL'
  | 'QUADCOPTER_COMMERCIAL'
  | 'FIXED_WING'
  | 'HELICOPTER'
  | 'VTOL'
  | 'OTHER';

export const DRONE_TYPE_LABELS: Record<DroneType, string> = {
  QUADCOPTER_RECREATIONAL: 'کوادکوپتر تفریحی',
  QUADCOPTER_COMMERCIAL: 'کوادکوپتر تجاری',
  FIXED_WING: 'بال‌ثابت',
  HELICOPTER: 'هلیکوپتر',
  VTOL: 'برخاست/فرود عمودی (VTOL)',
  OTHER: 'سایر',
};

export type DroneVerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

export const DRONE_VERIFICATION_LABELS: Record<DroneVerificationStatus, string> = {
  PENDING: 'در انتظار بررسی',
  VERIFIED: 'تأییدشده',
  REJECTED: 'ردشده',
};

export type DroneImageType = 'SERIAL_LABEL' | 'PROPELLER' | 'OVERALL';

export const DRONE_IMAGE_TYPE_LABELS: Record<DroneImageType, string> = {
  SERIAL_LABEL: 'برچسب سریال',
  PROPELLER: 'ملخ',
  OVERALL: 'نمای کلی',
};

export interface AdminDroneImage {
  id: string;
  droneId: string;
  type: DroneImageType;
  url: string;
  createdAt: string;
}

interface AdminDroneBase {
  id: string;
  droneType: DroneType;
  model: string;
  manufacturer: string;
  serialNumber: string;
  bodySerialNumber: string;
  controllerSerialNumber: string;
  registrationNumber: string | null;
  weightKg: number | null;
  maxAltitudeM: number | null;
  rangeKm: number | null;
  verificationStatus: DroneVerificationStatus;
  createdAt: string;
  updatedAt: string;
  owner: { id: string; fullName: string; email: string; phone: string | null };
}

export interface AdminDroneListItem extends AdminDroneBase {
  _count: { images: number };
}

export interface AdminDroneDetail extends AdminDroneBase {
  images: AdminDroneImage[];
}

// ===================== Phase 7 — گزارش رویدادها (Audit Log) =====================

export interface AuditLogEntry {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  actor: { id: string; fullName: string; email: string; role: UserRole } | null;
}

export const AUDIT_ACTION_LABELS: Record<string, string> = {
  COMPANY_APPROVED: 'تأیید شرکت',
  COMPANY_REJECTED: 'رد شرکت',
  COMPANY_SUSPENDED: 'تعلیق شرکت',
  COMPANY_REACTIVATED: 'فعال‌سازی مجدد شرکت',
  SERVICE_AREA_CREATED: 'ایجاد محدوده فعالیت',
  SERVICE_AREA_UPDATED: 'ویرایش محدوده فعالیت',
  SERVICE_AREA_ACTIVATED: 'فعال‌سازی محدوده فعالیت',
  SERVICE_AREA_DEACTIVATED: 'غیرفعال‌سازی محدوده فعالیت',
  SERVICE_AREA_DELETED: 'حذف محدوده فعالیت',
  APPLICATION_VIEWED: 'مشاهده درخواست',
  APPLICATION_APPROVED: 'تأیید درخواست',
  APPLICATION_REJECTED: 'رد درخواست',
  USER_ACTIVATED: 'فعال‌سازی کاربر',
  USER_DEACTIVATED: 'غیرفعال‌سازی کاربر',
  DRONE_VERIFIED: 'تأیید پهپاد',
  DRONE_REJECTED: 'رد پهپاد',
  DRONE_VERIFICATION_RESET: 'بازگردانی وضعیت تأیید پهپاد',
};

export const ENTITY_TYPE_LABELS: Record<string, string> = {
  Company: 'شرکت',
  CompanyServiceArea: 'محدوده فعالیت',
  LicenseApplication: 'درخواست مجوز',
  User: 'کاربر',
  Drone: 'پهپاد',
};
