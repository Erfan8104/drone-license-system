import api from './api';
import type { ApiSuccess } from '@/types/api';
import type {
  AdminApplicationListItem,
  AdminCompanyDetail,
  AdminCompanyListItem,
  AdminDashboardSummary,
  PaginatedResult,
} from '@/types/admin';
import type { CompanyServiceArea, CompanyStatus } from '@/types/company';
import type { GeoJsonPolygon } from '@/types/flightArea';

export async function getDashboard(): Promise<AdminDashboardSummary> {
  const res = await api.get<ApiSuccess<AdminDashboardSummary>>('/admin/dashboard');
  return res.data.data;
}

export interface ListCompaniesParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: CompanyStatus;
}

export async function listCompanies(
  params: ListCompaniesParams = {},
): Promise<PaginatedResult<AdminCompanyListItem>> {
  const res = await api.get<ApiSuccess<PaginatedResult<AdminCompanyListItem>>>('/admin/companies', {
    params,
  });
  return res.data.data;
}

export async function getCompany(id: string): Promise<AdminCompanyDetail> {
  const res = await api.get<ApiSuccess<AdminCompanyDetail>>(`/admin/companies/${id}`);
  return res.data.data;
}

export async function updateCompanyStatus(
  id: string,
  status: CompanyStatus,
  reason?: string,
): Promise<{ company: AdminCompanyDetail['company'] }> {
  const res = await api.patch<ApiSuccess<{ company: AdminCompanyDetail['company'] }>>(
    `/admin/companies/${id}/status`,
    { status, reason },
  );
  return res.data.data;
}

// ---------- Service Areas (Admin oversight) ----------

export interface ServiceAreaInput {
  name: string;
  geometry: GeoJsonPolygon;
  centerLat: number;
  centerLng: number;
}

export async function listCompanyServiceAreas(companyId: string): Promise<CompanyServiceArea[]> {
  const res = await api.get<ApiSuccess<{ items: CompanyServiceArea[] }>>(
    `/admin/companies/${companyId}/service-areas`,
  );
  return res.data.data.items;
}

export async function updateServiceAreaStatus(
  companyId: string,
  areaId: string,
  status: 'ACTIVE' | 'INACTIVE',
): Promise<CompanyServiceArea> {
  const res = await api.patch<ApiSuccess<{ serviceArea: CompanyServiceArea }>>(
    `/admin/companies/${companyId}/service-areas/${areaId}/status`,
    { status },
  );
  return res.data.data.serviceArea;
}

export async function deleteServiceArea(companyId: string, areaId: string): Promise<void> {
  await api.delete(`/admin/companies/${companyId}/service-areas/${areaId}`);
}

// ---------- Applications (read-only monitoring) ----------

export interface ListApplicationsParams {
  page?: number;
  pageSize?: number;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  applicantSearch?: string;
  approvedCompanyId?: string;
}

export async function listApplications(
  params: ListApplicationsParams = {},
): Promise<PaginatedResult<AdminApplicationListItem>> {
  const res = await api.get<ApiSuccess<PaginatedResult<AdminApplicationListItem>>>(
    '/admin/applications',
    { params },
  );
  return res.data.data;
}
