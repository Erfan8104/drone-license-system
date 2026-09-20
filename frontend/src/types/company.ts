import type { GeoJsonPolygon } from './flightArea';
import type { ActivityType, ApplicationStatus } from './application';
import type { Drone } from './drone';
import type { Friend } from './friend';

export type CompanyStatus = 'PENDING' | 'ACTIVE' | 'SUSPENDED' | 'REJECTED';

export const COMPANY_STATUS_LABELS: Record<CompanyStatus, string> = {
  PENDING: 'در انتظار تأیید',
  ACTIVE: 'فعال',
  SUSPENDED: 'تعلیق‌شده',
  REJECTED: 'ردشده',
};

export interface Company {
  id: string;
  name: string;
  registrationNumber: string;
  nationalId: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  description: string | null;
  status: CompanyStatus;
  // Phase 6: دلیل آخرین تغییر وضعیت (توسط Admin)
  statusReason?: string | null;
  createdAt: string;
  updatedAt: string;
}

export type ServiceAreaStatus = 'ACTIVE' | 'INACTIVE';

export interface CompanyServiceArea {
  id: string;
  companyId: string;
  name: string;
  geometry: GeoJsonPolygon;
  centerLat: number;
  centerLng: number;
  status: ServiceAreaStatus;
  createdAt: string;
  updatedAt: string;
}

export type DispatchStatus = 'PENDING' | 'VIEWED' | 'APPROVED' | 'REJECTED' | 'CLOSED';

export const DISPATCH_STATUS_LABELS: Record<DispatchStatus, string> = {
  PENDING: 'جدید',
  VIEWED: 'مشاهده‌شده',
  APPROVED: 'تأییدشده',
  REJECTED: 'ردشده',
  CLOSED: 'بسته‌شده',
};

export interface DispatchApplicant {
  id: string;
  fullName: string;
  phone: string | null;
  email: string;
  applicantProfile?: {
    nationalId: string | null;
    address: string | null;
    city: string | null;
    postalCode: string | null;
  } | null;
}

export interface DispatchTeamMember {
  id: string;
  friendId: string;
  friend: Friend;
}

export interface DispatchApplicationSummary {
  id: string;
  status: ApplicationStatus;
  activityType: ActivityType | null;
  flightDate: string | null;
  flightTimeFrom: string | null;
  flightTimeTo: string | null;
  maxAltitudeM: number | null;
  description: string | null;
  flightProvince: string | null;
  flightCity: string | null;
  applicantCity?: string | null;
  applicantPostalCode?: string | null;
  applicantAddress?: string | null;
  createdAt: string;
  submittedAt: string | null;
  applicant: DispatchApplicant;
  drone: Drone | null;
  flightArea: {
    id: string;
    geometry: GeoJsonPolygon;
    centerLat: number;
    centerLng: number;
  } | null;
  teamMembers: DispatchTeamMember[];
  permitDocumentUrl?: string | null;
  permitOrganizationName?: string | null;
  nationalCardDocumentUrl?: string | null;
  activityLicenseDocumentUrl?: string | null;
}

// یک ردیف در لیست «درخواست‌های ارسال‌شده به شرکت»
export interface ApplicationDispatch {
  id: string;
  applicationId: string;
  companyId: string;
  status: DispatchStatus;
  assignedAt: string;
  viewedAt: string | null;
  reviewedAt: string | null;
  reviewNote: string | null;
  createdAt: string;
  updatedAt: string;
  application: DispatchApplicationSummary;
}

export interface CompanyApplicationDetail {
  application: DispatchApplicationSummary & {
    approvedCompany: { id: string; name: string } | null;
  };
  dispatch: ApplicationDispatch;
}

// Step 5: پاسخ Endpoint آمار داشبورد (GET /company/dashboard/stats)
export interface DashboardStats {
  total: number;
  pending: number;
  viewed: number;
  approved: number;
  rejected: number;
}

// Step 5: پاسخ Paginate‌شدهٔ GET /company/applications
export interface PaginatedApplications {
  items: ApplicationDispatch[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
