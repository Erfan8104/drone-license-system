import { defineStore } from 'pinia';
import { ref } from 'vue';
import * as applicationsService from '@/services/applications.service';
import type { LicenseApplication } from '@/types/application';

export const useApplicationsStore = defineStore('applications', () => {
  const applications = ref<LicenseApplication[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function fetchApplications() {
    loading.value = true;
    error.value = null;
    try {
      applications.value = await applicationsService.listApplications();
    } catch (err: any) {
      error.value = err?.response?.data?.error?.message ?? 'خطا در دریافت لیست درخواست‌ها';
    } finally {
      loading.value = false;
    }
  }

  async function removeApplication(id: string) {
    await applicationsService.deleteApplication(id);
    applications.value = applications.value.filter((a) => a.id !== id);
  }

  return { applications, loading, error, fetchApplications, removeApplication };
});
