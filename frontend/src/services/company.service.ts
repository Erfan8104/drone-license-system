import api from './api';
import type { ApiSuccess } from '@/types/api';
import type {
  Company,
  CompanyApplicationDetail,
  CompanyServiceArea,
  DashboardStats,
  DispatchStatus,
  PaginatedApplications,
} from '@/types/company';
import type { GeoJsonPolygon } from '@/types/flightArea';

export interface ListApplicationsParams {
  page?: number;
  pageSize?: number;
  status?: DispatchStatus | null;
  search?: string | null;
}

// ---------- Profile ----------

export async function getProfile(): Promise<Company> {
  const res = await api.get<ApiSuccess<{ company: Company }>>('/company/profile');
  return res.data.data.company;
}

export interface UpdateProfileInput {
  name?: string;
  phone?: string;
  email?: string;
  address?: string;
  description?: string;
}

export async function updateProfile(input: UpdateProfileInput): Promise<Company> {
  const res = await api.patch<ApiSuccess<{ company: Company }>>('/company/profile', input);
  return res.data.data.company;
}

// ---------- Service Areas ----------

export interface ServiceAreaInput {
  name: string;
  geometry: GeoJsonPolygon;
  centerLat: number;
  centerLng: number;
}

export async function listServiceAreas(): Promise<CompanyServiceArea[]> {
  const res = await api.get<ApiSuccess<{ items: CompanyServiceArea[] }>>('/company/service-areas');
  return res.data.data.items;
}

export async function getServiceArea(id: string): Promise<CompanyServiceArea> {
  const res = await api.get<ApiSuccess<{ serviceArea: CompanyServiceArea }>>(
    `/company/service-areas/${id}`,
  );
  return res.data.data.serviceArea;
}

export async function createServiceArea(input: ServiceAreaInput): Promise<CompanyServiceArea> {
  const res = await api.post<ApiSuccess<{ serviceArea: CompanyServiceArea }>>(
    '/company/service-areas',
    input,
  );
  return res.data.data.serviceArea;
}

export async function updateServiceArea(
  id: string,
  input: ServiceAreaInput,
): Promise<CompanyServiceArea> {
  const res = await api.patch<ApiSuccess<{ serviceArea: CompanyServiceArea }>>(
    `/company/service-areas/${id}`,
    input,
  );
  return res.data.data.serviceArea;
}

export async function deleteServiceArea(id: string): Promise<void> {
  await api.delete(`/company/service-areas/${id}`);
}

// Phase 6: فعال/غیرفعال کردن یک محدوده فعالیت
export async function updateServiceAreaStatus(
  id: string,
  status: 'ACTIVE' | 'INACTIVE',
): Promise<CompanyServiceArea> {
  const res = await api.patch<ApiSuccess<{ serviceArea: CompanyServiceArea }>>(
    `/company/service-areas/${id}/status`,
    { status },
  );
  return res.data.data.serviceArea;
}

// ---------- Applications ----------

export interface ListApplicationsParams {
  page?: number;
  pageSize?: number;
  status?: DispatchStatus | null;
}

export async function listApplications(
  params: ListApplicationsParams = {},
): Promise<PaginatedApplications> {
  const res = await api.get<ApiSuccess<PaginatedApplications>>('/company/applications', {
    params: {
      page: params.page,
      pageSize: params.pageSize,
      status: params.status ?? undefined,
      search: params.search ?? undefined,
    },
  });
  return res.data.data;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const res = await api.get<ApiSuccess<{ stats: DashboardStats }>>('/company/dashboard/stats');
  return res.data.data.stats;
}

export async function getApplication(id: string): Promise<CompanyApplicationDetail> {
  const res = await api.get<ApiSuccess<CompanyApplicationDetail>>(`/company/applications/${id}`);
  return res.data.data;
}

export async function viewApplication(id: string): Promise<CompanyApplicationDetail> {
  const res = await api.post<ApiSuccess<CompanyApplicationDetail>>(
    `/company/applications/${id}/view`,
  );
  return res.data.data;
}

export async function approveApplication(id: string): Promise<CompanyApplicationDetail> {
  const res = await api.post<ApiSuccess<CompanyApplicationDetail>>(
    `/company/applications/${id}/approve`,
  );
  return res.data.data;
}

export async function rejectApplication(
  id: string,
  reason: string,
): Promise<CompanyApplicationDetail> {
  const res = await api.post<ApiSuccess<CompanyApplicationDetail>>(
    `/company/applications/${id}/reject`,
    { reason },
  );
  return res.data.data;
}
