import { defineStore } from 'pinia';
import { ref } from 'vue';
import * as applicationsService from '@/services/applications.service';
import type { ActivityType, LicenseApplication } from '@/types/application';
import type { GeoJsonPolygon } from '@/types/flightArea';

export const useApplicationsStore = defineStore('applications', () => {
  const applications = ref<LicenseApplication[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Form & Wizard State
  const currentStep = ref<number>(1);
  const currentApplicationId = ref<string | null>(null);

  const selectedDroneId = ref<string>('');
  const activityType = ref<ActivityType | ''>('');
  const flightDate = ref<string>('');
  const flightTimeFrom = ref<string>('');
  const flightTimeTo = ref<string>('');
  const maxAltitudeM = ref<number>(120);
  const description = ref<string>('');
  const permitDocument = ref<File | null>(null);
  const permitOrganizationName = ref<string>('');

  const applicantCity = ref<string>('');
  const flightProvince = ref<string>('');
  const flightCity = ref<string>('');
  const applicantPostalCode = ref<string>('');
  const applicantAddress = ref<string>('');

  const flightArea = ref<GeoJsonPolygon | null>(null);
  const flightAreaCenter = ref<{ lat: number; lng: number }>({ lat: 35.6892, lng: 51.389 });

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

  async function saveProgress() {
    const payload = {
      droneId: selectedDroneId.value || undefined,
      activityType: (activityType.value as ActivityType) || undefined,
      flightDate: flightDate.value || undefined,
      flightTimeFrom: flightTimeFrom.value || undefined,
      flightTimeTo: flightTimeTo.value || undefined,
      maxAltitudeM: maxAltitudeM.value,
      description: description.value,
      applicantCity: applicantCity.value,
      flightProvince: flightProvince.value || undefined,
      flightCity: flightCity.value || undefined,
      applicantPostalCode: applicantPostalCode.value,
      applicantAddress: applicantAddress.value,
      permitDocument: permitDocument.value ?? undefined,
      permitOrganizationName: permitOrganizationName.value.trim() || undefined,
      flightArea: flightArea.value
        ? {
            geometry: flightArea.value,
            centerLat: flightAreaCenter.value.lat,
            centerLng: flightAreaCenter.value.lng,
          }
        : undefined,
    };

    if (!currentApplicationId.value) {
      const created = await applicationsService.createApplication(payload);
      currentApplicationId.value = created.id;
      return created;
    } else {
      return await applicationsService.updateApplication(currentApplicationId.value, payload);
    }
  }

  async function submitCurrentApplication() {
    if (!currentApplicationId.value) {
      await saveProgress();
    }
    if (!currentApplicationId.value) return;

    loading.value = true;
    try {
      await saveProgress();
      return await applicationsService.submitApplication(currentApplicationId.value);
    } finally {
      loading.value = false;
    }
  }

  async function removeApplication(id: string) {
    console.log('DELETE ID:', id);

    try {
      await applicationsService.deleteApplication(id);

      applications.value = applications.value.filter((a) => a.id !== id);

      console.log('DELETE SUCCESS');
    } catch (error: any) {
      console.error('DELETE ERROR:', error);
      console.error('STATUS:', error?.response?.status);
      console.error('DATA:', error?.response?.data);
    }
  }

  return {
    applications,
    loading,
    error,
    currentStep,
    currentApplicationId,
    selectedDroneId,
    activityType,
    flightDate,
    flightTimeFrom,
    flightTimeTo,
    maxAltitudeM,
    description,
    permitDocument,
    permitOrganizationName,
    applicantCity,
    flightProvince,
    flightCity,
    applicantPostalCode,
    applicantAddress,
    flightArea,
    flightAreaCenter,
    fetchApplications,
    saveProgress,
    submitCurrentApplication,
    removeApplication,
  };
});
