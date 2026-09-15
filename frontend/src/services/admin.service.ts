import api from './api';
import type { ApiSuccess } from '@/types/api';
import type {
  AdminApplicationListItem,
  AdminCompanyDetail,
  AdminCompanyListItem,
  AdminDashboardSummary,
  AdminDroneDetail,
  AdminDroneListItem,
  AdminUserDetail,
  AdminUserListItem,
  AdminUserStatusResult,
  AuditLogEntry,
  DroneType,
  DroneVerificationStatus,
  PaginatedResult,
  UserRole,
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

// ---------- Phase 7: Users (Admin management) ----------

export interface ListUsersParams {
  page?: number;
  pageSize?: number;
  search?: string;
  role?: UserRole;
  isActive?: boolean;
}

export async function listUsers(
  params: ListUsersParams = {},
): Promise<PaginatedResult<AdminUserListItem>> {
  const res = await api.get<ApiSuccess<PaginatedResult<AdminUserListItem>>>('/admin/users', {
    params,
  });
  return res.data.data;
}

export async function getUser(id: string): Promise<AdminUserDetail> {
  const res = await api.get<ApiSuccess<AdminUserDetail>>(`/admin/users/${id}`);
  return res.data.data;
}

export async function updateUserStatus(
  id: string,
  isActive: boolean,
  reason?: string,
): Promise<{ user: AdminUserStatusResult }> {
  const res = await api.patch<ApiSuccess<{ user: AdminUserStatusResult }>>(
    `/admin/users/${id}/status`,
    { isActive, reason },
  );
  return res.data.data;
}

// ---------- Phase 7: Drones (Admin verification) ----------

export interface ListDronesParams {
  page?: number;
  pageSize?: number;
  search?: string;
  verificationStatus?: DroneVerificationStatus;
  droneType?: DroneType;
}

export async function listDrones(
  params: ListDronesParams = {},
): Promise<PaginatedResult<AdminDroneListItem>> {
  const res = await api.get<ApiSuccess<PaginatedResult<AdminDroneListItem>>>('/admin/drones', {
    params,
  });
  return res.data.data;
}

export async function getDrone(id: string): Promise<AdminDroneDetail> {
  const res = await api.get<ApiSuccess<{ drone: AdminDroneDetail }>>(`/admin/drones/${id}`);
  return res.data.data.drone;
}

export async function updateDroneVerification(
  id: string,
  status: DroneVerificationStatus,
  reason?: string,
): Promise<AdminDroneDetail> {
  const res = await api.patch<ApiSuccess<{ drone: AdminDroneDetail }>>(
    `/admin/drones/${id}/verification`,
    { status, reason },
  );
  return res.data.data.drone;
}

// ---------- Phase 7: Audit Log ----------

export interface ListAuditLogParams {
  page?: number;
  pageSize?: number;
  action?: string;
  entityType?: string;
  actorUserId?: string;
  dateFrom?: string;
  dateTo?: string;
}

export async function listAuditLog(
  params: ListAuditLogParams = {},
): Promise<PaginatedResult<AuditLogEntry>> {
  const res = await api.get<ApiSuccess<PaginatedResult<AuditLogEntry>>>('/admin/audit-log', {
    params,
  });
  return res.data.data;
}
