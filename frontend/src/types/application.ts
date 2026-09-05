import type { Drone } from './drone';

export type ActivityType =
  | 'AERIAL_PHOTOGRAPHY'
  | 'AGRICULTURE'
  | 'SURVEYING'
  | 'INSPECTION'
  | 'FILMING'
  | 'RECREATIONAL'
  | 'OTHER';

export const ACTIVITY_TYPE_LABELS: Record<ActivityType, string> = {
  AERIAL_PHOTOGRAPHY: 'عکاسی هوایی',
  AGRICULTURE: 'کشاورزی',
  SURVEYING: 'نقشه‌برداری',
  INSPECTION: 'بازرسی',
  FILMING: 'فیلم‌برداری',
  RECREATIONAL: 'تفریحی',
  OTHER: 'سایر',
};

export type ApplicationStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'DISPATCHED'
  | 'NO_COMPANY_FOUND'
  | 'APPROVED'
  | 'REJECTED'
  | 'NEEDS_CORRECTION';

// Phase 5.5: دو وضعیت DISPATCHED (ارسال‌شده برای شرکت‌ها) و NO_COMPANY_FOUND
// (هیچ شرکت واجد شرایطی پیدا نشد) به Workflow اضافه شدند.
export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  DRAFT: 'پیش‌نویس',
  SUBMITTED: 'ارسال‌شده',
  UNDER_REVIEW: 'در حال بررسی',
  DISPATCHED: 'ارسال‌شده برای شرکت‌ها',
  NO_COMPANY_FOUND: 'شرکتی پیدا نشد',
  APPROVED: 'تأییدشده',
  REJECTED: 'ردشده',
  NEEDS_CORRECTION: 'نیازمند اصلاح',
};

export interface LicenseApplication {
  id: string;
  applicantId: string;
  droneId: string | null;
  drone?: Pick<Drone, 'id' | 'model' | 'serialNumber'> | Drone | null;
  activityType: ActivityType | null;
  status: ApplicationStatus;
  description: string | null;
  flightDate: string | null;
  flightTimeFrom: string | null;
  flightTimeTo: string | null;
  maxAltitudeM: number | null;
  createdAt: string;
  updatedAt: string;
  submittedAt: string | null;
  // Phase 5.5: شرکت تأییدکننده نهایی (در صورت وجود)
  approvedCompany?: { id: string; name: string } | null;
}
