<script setup lang="ts">
import FlightAreaMap from '@/components/FlightAreaMap.vue';
import FlightLocationFields from '@/components/application/FlightLocationFields.vue';
import ApplicantLayout from '@/layouts/ApplicantLayout.vue';
import * as applicationsService from '@/services/applications.service';
import * as flightAreasService from '@/services/flightAreas.service';
import type { GeoJsonPolygon } from '@/types/flightArea';
import { ArrowRight } from 'lucide-vue-next';
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();
const applicationId = route.params.id as string;

const geometry = ref<GeoJsonPolygon | null>(null);
const isReadOnly = ref(false);
const loading = ref(true);
const saving = ref(false);
const errorMessage = ref('');
const successMessage = ref('');
const flightProvince = ref('');
const flightCity = ref('');

const hasArea = computed(() => !!geometry.value);

function computeCenter(geo: GeoJsonPolygon): { lat: number; lng: number } {
  const ring = geo.coordinates[0].slice(0, -1);
  const sum = ring.reduce((acc, [lng, lat]) => ({ lat: acc.lat + lat, lng: acc.lng + lng }), {
    lat: 0,
    lng: 0,
  });
  return { lat: sum.lat / ring.length, lng: sum.lng / ring.length };
}

onMounted(async () => {
  try {
    const application = await applicationsService.getApplication(applicationId);
    isReadOnly.value = !['DRAFT', 'NEEDS_CORRECTION'].includes(application.status);
    flightProvince.value = application.flightProvince ?? '';
    flightCity.value = application.flightCity ?? '';

    const flightArea = await flightAreasService.getFlightArea(applicationId);
    if (flightArea) {
      geometry.value = flightArea.geometry;
    }
  } catch {
    errorMessage.value = 'دریافت اطلاعات با خطا مواجه شد.';
  } finally {
    loading.value = false;
  }
});

async function handleSave() {
  if (!flightProvince.value || !flightCity.value) {
    errorMessage.value = 'ابتدا استان و شهر محل اجرای عملیات را انتخاب کنید.';
    return;
  }

  if (!geometry.value) {
    errorMessage.value = 'ابتدا محدوده پرواز را روی نقشه رسم کنید.';
    return;
  }

  errorMessage.value = '';
  successMessage.value = '';
  saving.value = true;
  try {
    const center = computeCenter(geometry.value);
    await applicationsService.updateApplication(applicationId, {
      flightProvince: flightProvince.value || undefined,
      flightCity: flightCity.value || undefined,
    });
    await flightAreasService.saveFlightArea(applicationId, {
      geometry: geometry.value,
      centerLat: center.lat,
      centerLng: center.lng,
    });
    successMessage.value = 'محدوده پرواز با موفقیت ذخیره شد.';
  } catch (err: any) {
    const details = err?.response?.data?.error?.details;
    errorMessage.value =
      Array.isArray(details) && details.length
        ? details.map((d: any) => d.message).join(' | ')
        : (err?.response?.data?.error?.message ?? 'ذخیره محدوده پرواز با خطا مواجه شد.');
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <ApplicantLayout>
    <div class="max-w-3xl mx-auto">
      <button
        @click="router.push(`/applications/${applicationId}`)"
        class="flex items-center gap-1 text-sm text-gray-500 hover:text-primary-600 mb-4 transition"
      >
        <ArrowRight :size="16" />
        بازگشت به درخواست
      </button>

      <div class="bg-white rounded-xl shadow p-6">
        <h1 class="text-xl font-bold text-gray-800 mb-1">محدوده پرواز</h1>
        <p class="text-sm text-gray-500 mb-4">
          محدوده مورد نظر برای پرواز پهپاد را روی نقشه انتخاب کنید.
        </p>

        <div v-if="loading" class="text-gray-500 text-sm">در حال بارگذاری...</div>

        <template v-else>
          <div v-if="isReadOnly" class="mb-4 text-sm bg-blue-50 text-blue-700 rounded-lg p-3">
            این درخواست دیگر قابل ویرایش نیست؛ محدوده پرواز فقط قابل مشاهده است.
          </div>

          <FlightAreaMap v-model="geometry" :read-only="isReadOnly" />

          <div class="mt-5 rounded-xl border border-gray-200 p-4">
            <p class="mb-3 text-sm font-semibold text-gray-800">محل اجرای عملیات پروازی</p>
            <FlightLocationFields
              :province="flightProvince"
              :city="flightCity"
              :disabled="isReadOnly"
              @update:province="flightProvince = $event"
              @update:city="flightCity = $event"
            />
          </div>

          <p v-if="errorMessage" class="text-sm text-red-600 mt-3">{{ errorMessage }}</p>
          <p v-if="successMessage" class="text-sm text-green-600 mt-3">{{ successMessage }}</p>

          <div v-if="!isReadOnly" class="mt-4">
            <button
              @click="handleSave"
              :disabled="saving || !hasArea"
              class="bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white rounded-lg px-4 py-2 text-sm font-medium transition"
            >
              {{ saving ? 'در حال ذخیره...' : 'ذخیره محدوده پرواز' }}
            </button>
          </div>
        </template>
      </div>
    </div>
  </ApplicantLayout>
</template>
