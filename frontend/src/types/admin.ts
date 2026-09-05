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
}

// ماتریس Transitionهای مجاز وضعیت شرکت (فقط برای UX Frontend؛ مرجع نهایی Backend است)
export const COMPANY_STATUS_TRANSITIONS: Record<CompanyStatus, CompanyStatus[]> = {
  PENDING: ['ACTIVE', 'REJECTED'],
  ACTIVE: ['SUSPENDED', 'REJECTED'],
  SUSPENDED: ['ACTIVE'],
  REJECTED: [],
};
