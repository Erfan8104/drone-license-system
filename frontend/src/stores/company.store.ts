import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import * as companyService from '@/services/company.service';
import type {
  ApplicationDispatch,
  Company,
  CompanyApplicationDetail,
  CompanyServiceArea,
} from '@/types/company';

export const useCompanyStore = defineStore('company', () => {
  const profile = ref<Company | null>(null);
  const serviceAreas = ref<CompanyServiceArea[]>([]);
  const applications = ref<ApplicationDispatch[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const dashboardCounts = computed(() => {
    const counts = {
      total: applications.value.length,
      pending: 0,
      viewed: 0,
      approved: 0,
      rejected: 0,
    };
    for (const item of applications.value) {
      if (item.status === 'PENDING') counts.pending++;
      else if (item.status === 'VIEWED') counts.viewed++;
      else if (item.status === 'APPROVED') counts.approved++;
      else if (item.status === 'REJECTED') counts.rejected++;
    }
    return counts;
  });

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

  // Phase 6
  async function toggleServiceAreaStatus(id: string, status: 'ACTIVE' | 'INACTIVE') {
    const updated = await companyService.updateServiceAreaStatus(id, status);
    const idx = serviceAreas.value.findIndex((a) => a.id === id);
    if (idx !== -1) serviceAreas.value[idx] = updated;
    return updated;
  }

  async function fetchApplications() {
    loading.value = true;
    error.value = null;
    try {
      applications.value = await companyService.listApplications();
    } catch (err: any) {
      error.value = extractError(err, 'خطا در دریافت لیست درخواست‌ها');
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
    loading,
    error,
    dashboardCounts,
    fetchProfile,
    updateProfile,
    fetchServiceAreas,
    removeServiceArea,
    toggleServiceAreaStatus,
    fetchApplications,
    fetchApplicationDetail,
  };
});
