<script setup lang="ts">
import AdminLayout from '@/layouts/AdminLayout.vue';
import * as adminService from '@/services/admin.service';
import {
  DRONE_TYPE_LABELS,
  DRONE_VERIFICATION_LABELS,
  type AdminDroneListItem,
  type DroneType,
  type DroneVerificationStatus,
  type Pagination,
} from '@/types/admin';
import { Search } from 'lucide-vue-next';
import { onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

const items = ref<AdminDroneListItem[]>([]);
const pagination = ref<Pagination | null>(null);
const loading = ref(true);
const errorMessage = ref('');

const search = ref('');
const verificationFilter = ref<DroneVerificationStatus | ''>('');
const typeFilter = ref<DroneType | ''>('');
const page = ref(1);

const verificationOptions: { value: DroneVerificationStatus | ''; label: string }[] = [
  { value: '', label: 'همه وضعیت‌ها' },
  ...(Object.entries(DRONE_VERIFICATION_LABELS) as [DroneVerificationStatus, string][]).map(
    ([value, label]) => ({ value, label }),
  ),
];

const typeOptions: { value: DroneType | ''; label: string }[] = [
  { value: '', label: 'همه انواع' },
  ...(Object.entries(DRONE_TYPE_LABELS) as [DroneType, string][]).map(([value, label]) => ({
    value,
    label,
  })),
];

let searchDebounce: ReturnType<typeof setTimeout> | null = null;

async function load() {
  loading.value = true;
  errorMessage.value = '';
  try {
    const result = await adminService.listDrones({
      page: page.value,
      pageSize: 20,
      search: search.value || undefined,
      verificationStatus: verificationFilter.value || undefined,
      droneType: typeFilter.value || undefined,
    });
    items.value = result.items;
    pagination.value = result.pagination;
  } catch (err: any) {
    errorMessage.value =
      err?.response?.data?.error?.message ?? 'دریافت لیست پهپادها با خطا مواجه شد.';
  } finally {
    loading.value = false;
  }
}

onMounted(load);

watch([verificationFilter, typeFilter], () => {
  page.value = 1;
  load();
});

watch(search, () => {
  if (searchDebounce) clearTimeout(searchDebounce);
  searchDebounce = setTimeout(() => {
    page.value = 1;
    load();
  }, 400);
});

function goToPage(p: number) {
  page.value = p;
  load();
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString('fa-IR');
}

const verificationBadgeClass: Record<DroneVerificationStatus, string> = {
  PENDING: 'bg-amber-100 text-amber-700',
  VERIFIED: 'bg-green-100 text-green-700',
  REJECTED: 'bg-red-100 text-red-600',
};
</script>

<template>
  <AdminLayout>
    <h1 class="text-xl font-bold text-gray-800 mb-6">تأیید پهپادها</h1>

    <div
      class="bg-white rounded-xl shadow p-4 mb-4 flex flex-col sm:flex-row gap-3 sm:items-center"
    >
      <div class="relative flex-1">
        <Search :size="16" class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          v-model="search"
          type="text"
          placeholder="جستجو بر اساس مدل، سازنده، شماره سریال یا مالک"
          class="w-full rounded-lg border border-gray-300 pr-9 pl-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>
      <select
        v-model="verificationFilter"
        class="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
      >
        <option v-for="opt in verificationOptions" :key="opt.value" :value="opt.value">
          {{ opt.label }}
        </option>
      </select>
      <select
        v-model="typeFilter"
        class="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
      >
        <option v-for="opt in typeOptions" :key="opt.value" :value="opt.value">
          {{ opt.label }}
        </option>
      </select>
    </div>

    <div v-if="loading" class="text-gray-500 text-sm">در حال بارگذاری...</div>
    <div v-else-if="errorMessage" class="bg-white rounded-xl shadow p-6 text-sm text-red-600">
      {{ errorMessage }}
    </div>
    <div
      v-else-if="items.length === 0"
      class="bg-white rounded-xl shadow p-8 text-center text-gray-400 text-sm"
    >
      پهپادی یافت نشد.
    </div>

    <div v-else class="bg-white rounded-xl shadow overflow-x-auto">
      <table class="w-full text-sm text-right">
        <thead class="bg-gray-50 text-gray-500">
          <tr>
            <th class="px-4 py-3 font-medium">مدل / سازنده</th>
            <th class="px-4 py-3 font-medium">مالک</th>
            <th class="px-4 py-3 font-medium">نوع</th>
            <th class="px-4 py-3 font-medium">شماره سریال بدنه</th>
            <th class="px-4 py-3 font-medium">تصاویر</th>
            <th class="px-4 py-3 font-medium">وضعیت تأیید</th>
            <th class="px-4 py-3 font-medium">تاریخ ثبت</th>
            <th class="px-4 py-3 font-medium">عملیات</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="drone in items" :key="drone.id" class="border-t border-gray-100">
            <td class="px-4 py-3">
              <p class="text-gray-800 font-medium">{{ drone.model }}</p>
              <p class="text-gray-400 text-xs">{{ drone.manufacturer }}</p>
            </td>
            <td class="px-4 py-3">
              <p class="text-gray-800">{{ drone.owner.fullName }}</p>
              <p class="text-gray-400 text-xs">{{ drone.owner.email }}</p>
            </td>
            <td class="px-4 py-3 text-gray-600">{{ DRONE_TYPE_LABELS[drone.droneType] }}</td>
            <td class="px-4 py-3 text-gray-500 font-mono text-xs">{{ drone.bodySerialNumber }}</td>
            <td class="px-4 py-3 text-gray-500">{{ drone._count.images }}</td>
            <td class="px-4 py-3">
              <span
                class="text-xs px-2 py-1 rounded-full"
                :class="verificationBadgeClass[drone.verificationStatus]"
              >
                {{ DRONE_VERIFICATION_LABELS[drone.verificationStatus] }}
              </span>
            </td>
            <td class="px-4 py-3 text-gray-500">{{ formatDate(drone.createdAt) }}</td>
            <td class="px-4 py-3">
              <button
                @click="router.push(`/admin/drones/${drone.id}`)"
                class="text-primary-600 hover:text-primary-700 text-xs font-medium"
              >
                مشاهده
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <div
        v-if="pagination && pagination.totalPages > 1"
        class="flex items-center justify-center gap-2 py-4 border-t border-gray-100"
      >
        <button
          v-for="p in pagination.totalPages"
          :key="p"
          @click="goToPage(p)"
          class="w-8 h-8 rounded-lg text-xs transition"
          :class="p === page ? 'bg-primary-600 text-white' : 'text-gray-500 hover:bg-gray-100'"
        >
          {{ p }}
        </button>
      </div>
    </div>
  </AdminLayout>
</template>
