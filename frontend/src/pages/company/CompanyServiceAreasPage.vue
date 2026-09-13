<script setup lang="ts">
import FlightAreaMap from '@/components/FlightAreaMap.vue';
import CompanyLayout from '@/layouts/CompanyLayout.vue';
import * as companyService from '@/services/company.service';
import { useCompanyStore } from '@/stores/company.store';
import type { CompanyServiceArea } from '@/types/company';
import type { GeoJsonPolygon } from '@/types/flightArea';
import { Pencil, Plus, Power, Trash2 } from 'lucide-vue-next';
import { computed, onMounted, ref } from 'vue';

const companyStore = useCompanyStore();

const loading = ref(true);
const showForm = ref(false);
const editingId = ref<string | null>(null);
const name = ref('');
const geometry = ref<GeoJsonPolygon | null>(null);
const saving = ref(false);
const errorMessage = ref('');
const successMessage = ref('');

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
  await companyStore.fetchServiceAreas();
  loading.value = false;
});

function openCreateForm() {
  editingId.value = null;
  name.value = '';
  geometry.value = null;
  errorMessage.value = '';
  successMessage.value = '';
  showForm.value = true;
}

function openEditForm(area: CompanyServiceArea) {
  editingId.value = area.id;
  name.value = area.name;
  geometry.value = area.geometry;
  errorMessage.value = '';
  successMessage.value = '';
  showForm.value = true;
}

function closeForm() {
  showForm.value = false;
}

async function handleSave() {
  if (!name.value.trim() || !geometry.value) {
    errorMessage.value = 'نام محدوده و رسم Polygon هر دو الزامی هستند.';
    return;
  }

  errorMessage.value = '';
  saving.value = true;
  try {
    const center = computeCenter(geometry.value);
    const payload: companyService.ServiceAreaInput = {
      name: name.value.trim(),
      geometry: geometry.value,
      centerLat: center.lat,
      centerLng: center.lng,
    };

    if (editingId.value) {
      await companyService.updateServiceArea(editingId.value, payload);
    } else {
      await companyService.createServiceArea(payload);
    }

    await companyStore.fetchServiceAreas();
    successMessage.value = 'محدوده فعالیت با موفقیت ذخیره شد.';
    showForm.value = false;
  } catch (err: any) {
    const details = err?.response?.data?.error?.details;
    errorMessage.value =
      Array.isArray(details) && details.length
        ? details.map((d: any) => d.message).join(' | ')
        : (err?.response?.data?.error?.message ?? 'ذخیره محدوده فعالیت با خطا مواجه شد.');
  } finally {
    saving.value = false;
  }
}

async function handleDelete(area: CompanyServiceArea) {
  if (!confirm(`آیا از حذف محدوده «${area.name}» مطمئن هستید؟`)) return;
  try {
    await companyStore.removeServiceArea(area.id);
  } catch (err: any) {
    alert(err?.response?.data?.error?.message ?? 'حذف محدوده با خطا مواجه شد.');
  }
}

// Phase 6
async function handleToggleStatus(area: CompanyServiceArea) {
  const nextStatus = area.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
  try {
    await companyStore.toggleServiceAreaStatus(area.id, nextStatus);
  } catch (err: any) {
    alert(err?.response?.data?.error?.message ?? 'تغییر وضعیت محدوده با خطا مواجه شد.');
  }
}
</script>

<template>
  <CompanyLayout>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-xl font-bold text-gray-800">محدوده‌های فعالیت شرکت</h1>
      <button
        v-if="!showForm"
        @click="openCreateForm"
        class="flex items-center gap-1 bg-primary-600 hover:bg-primary-700 text-white rounded-lg px-4 py-2 text-sm font-medium transition"
      >
        <Plus :size="16" />
        محدوده جدید
      </button>
    </div>

    <div v-if="showForm" class="bg-white rounded-xl shadow p-6 mb-6">
      <h2 class="font-bold text-gray-800 mb-4">
        {{ editingId ? 'ویرایش محدوده فعالیت' : 'افزودن محدوده فعالیت جدید' }}
      </h2>

      <div class="mb-4">
        <label class="block text-sm mb-1 text-gray-600">نام محدوده</label>
        <input
          v-model="name"
          type="text"
          placeholder="مثلاً: محدوده فعالیت استان تهران"
          class="w-full max-w-sm rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>

      <FlightAreaMap v-model="geometry" />

      <p v-if="errorMessage" class="text-sm text-red-600 mt-3">{{ errorMessage }}</p>
      <p v-if="successMessage" class="text-sm text-green-600 mt-3">{{ successMessage }}</p>

      <div class="flex items-center gap-3 mt-4">
        <button
          @click="handleSave"
          :disabled="saving || !hasArea"
          class="bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white rounded-lg px-4 py-2 text-sm font-medium transition"
        >
          {{ saving ? 'در حال ذخیره...' : 'ذخیره محدوده' }}
        </button>
        <button
          @click="closeForm"
          class="bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg px-4 py-2 text-sm font-medium transition"
        >
          انصراف
        </button>
      </div>
    </div>

    <div v-if="loading" class="text-gray-500 text-sm">در حال بارگذاری...</div>

    <div
      v-else-if="companyStore.serviceAreas.length === 0 && !showForm"
      class="bg-white rounded-xl shadow p-8 text-center text-gray-400 text-sm"
    >
      هنوز هیچ محدوده فعالیتی ثبت نکرده‌اید.
    </div>

    <div v-else class="grid gap-4 sm:grid-cols-2">
      <div
        v-for="area in companyStore.serviceAreas"
        :key="area.id"
        class="bg-white rounded-xl shadow p-4 flex items-center justify-between gap-3"
      >
        <div class="min-w-0">
          <p class="font-medium text-gray-800 truncate">{{ area.name }}</p>
          <p
            class="text-xs mt-1 font-medium"
            :class="area.status === 'ACTIVE' ? 'text-green-600' : 'text-gray-400'"
          >
            {{ area.status === 'ACTIVE' ? 'فعال' : 'غیرفعال' }}
          </p>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button
            type="button"
            @click="handleToggleStatus(area)"
            class="p-2 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 transition"
            :title="area.status === 'ACTIVE' ? 'غیرفعال‌سازی' : 'فعال‌سازی'"
          >
            <Power :size="18" />
          </button>
          <button
            type="button"
            @click="openEditForm(area)"
            class="p-2 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 transition"
            title="ویرایش"
          >
            <Pencil :size="18" />
          </button>
          <button
            type="button"
            @click="handleDelete(area)"
            class="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition"
            title="حذف"
          >
            <Trash2 :size="18" />
          </button>
        </div>
      </div>
    </div>
  </CompanyLayout>
</template>
