import { defineStore } from 'pinia';
import { ref } from 'vue';
import * as companyService from '@/services/company.service';
import type {
  ApplicationDispatch,
  Company,
  CompanyApplicationDetail,
  CompanyServiceArea,
  DashboardStats,
  DispatchStatus,
} from '@/types/company';

export const useCompanyStore = defineStore('company', () => {
  const profile = ref<Company | null>(null);
  const serviceAreas = ref<CompanyServiceArea[]>([]);
  const applications = ref<ApplicationDispatch[]>([]);
  const applicationsMeta = ref({ total: 0, page: 1, pageSize: 10, totalPages: 1 });
  const statusFilter = ref<DispatchStatus | null>(null);
  const searchFilter = ref<string>('');
  const stats = ref<DashboardStats>({
    total: 0,
    pending: 0,
    viewed: 0,
    approved: 0,
    rejected: 0,
  });
  const loading = ref(false);
  const error = ref<string | null>(null);

  function extractError(err: any, fallback: string) {
    const details = err?.response?.data?.error?.details;
    return Array.isArray(details) && details.length
      ? details.map((d: any) => d.message).join(' | ')
      : (err?.response?.data?.error?.message ?? fallback);
  }

  async function fetchProfile() {
    loading.value = true;
    error.value = null;
    try {
      profile.value = await companyService.getProfile();
    } catch (err: any) {
      error.value = extractError(err, 'خطا در دریافت اطلاعات شرکت');
    } finally {
      loading.value = false;
    }
  }

  async function updateProfile(input: companyService.UpdateProfileInput) {
    profile.value = await companyService.updateProfile(input);
  }

  async function fetchServiceAreas() {
    loading.value = true;
    error.value = null;
    try {
      serviceAreas.value = await companyService.listServiceAreas();
    } catch (err: any) {
      error.value = extractError(err, 'خطا در دریافت محدوده‌های فعالیت');
    } finally {
      loading.value = false;
    }
  }

  async function removeServiceArea(id: string) {
    await companyService.deleteServiceArea(id);
    serviceAreas.value = serviceAreas.value.filter((a) => a.id !== id);
  }

  async function toggleServiceAreaStatus(id: string, status: 'ACTIVE' | 'INACTIVE') {
    const updated = await companyService.updateServiceAreaStatus(id, status);
    const idx = serviceAreas.value.findIndex((a) => a.id === id);
    if (idx !== -1) serviceAreas.value[idx] = updated;
    return updated;
  }

  async function fetchApplications(
    options: {
      page?: number;
      status?: DispatchStatus | null;
      search?: string | null;
    } = {},
  ) {
    loading.value = true;
    error.value = null;
    try {
      const page = options.page ?? applicationsMeta.value.page;
      const status = options.status !== undefined ? options.status : statusFilter.value;
      const search = options.search !== undefined ? (options.search ?? '') : searchFilter.value;

      const result = await companyService.listApplications({
        page,
        pageSize: applicationsMeta.value.pageSize,
        status,
        search: search.trim() || null,
      });

      applications.value = result.items;
      applicationsMeta.value = {
        total: result.total,
        page: result.page,
        pageSize: result.pageSize,
        totalPages: result.totalPages,
      };
      statusFilter.value = status;
      searchFilter.value = search;
    } catch (err: any) {
      error.value = extractError(err, 'خطا در دریافت لیست درخواست‌ها');
    } finally {
      loading.value = false;
    }
  }

  async function fetchDashboardStats() {
    loading.value = true;
    error.value = null;
    try {
      stats.value = await companyService.getDashboardStats();
    } catch (err: any) {
      error.value = extractError(err, 'خطا در دریافت آمار داشبورد');
    } finally {
      loading.value = false;
    }
  }

  async function fetchApplicationDetail(id: string): Promise<CompanyApplicationDetail> {
    return companyService.getApplication(id);
  }

  return {
    profile,
    serviceAreas,
    applications,
    applicationsMeta,
    statusFilter,
    searchFilter,
    stats,
    loading,
    error,
    fetchProfile,
    updateProfile,
    fetchServiceAreas,
    removeServiceArea,
    toggleServiceAreaStatus,
    fetchApplications,
    fetchDashboardStats,
    fetchApplicationDetail,
  };
});
