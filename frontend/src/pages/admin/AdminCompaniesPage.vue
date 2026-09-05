<script setup lang="ts">
import AdminLayout from '@/layouts/AdminLayout.vue';
import * as adminService from '@/services/admin.service';
import { COMPANY_STATUS_LABELS, type CompanyStatus } from '@/types/company';
import type { AdminCompanyListItem, Pagination } from '@/types/admin';
import { Search } from 'lucide-vue-next';
import { onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

const items = ref<AdminCompanyListItem[]>([]);
const pagination = ref<Pagination | null>(null);
const loading = ref(true);
const errorMessage = ref('');

const search = ref('');
const statusFilter = ref<CompanyStatus | ''>('');
const page = ref(1);

const filterOptions: { value: CompanyStatus | ''; label: string }[] = [
  { value: '', label: 'همه' },
  { value: 'PENDING', label: 'در انتظار تأیید' },
  { value: 'ACTIVE', label: 'فعال' },
  { value: 'SUSPENDED', label: 'معلق' },
  { value: 'REJECTED', label: 'رد شده' },
];

let searchDebounce: ReturnType<typeof setTimeout> | null = null;

async function load() {
  loading.value = true;
  errorMessage.value = '';
  try {
    const result = await adminService.listCompanies({
      page: page.value,
      pageSize: 20,
      search: search.value || undefined,
      status: statusFilter.value || undefined,
    });
    items.value = result.items;
    pagination.value = result.pagination;
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.error?.message ?? 'دریافت لیست شرکت‌ها با خطا مواجه شد.';
  } finally {
    loading.value = false;
  }
}

onMounted(load);

watch(statusFilter, () => {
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

const statusBadgeClass: Record<CompanyStatus, string> = {
  PENDING: 'bg-amber-100 text-amber-700',
  ACTIVE: 'bg-green-100 text-green-700',
  SUSPENDED: 'bg-red-100 text-red-700',
  REJECTED: 'bg-gray-100 text-gray-500',
};
</script>

<template>
  <AdminLayout>
    <h1 class="text-xl font-bold text-gray-800 mb-6">مدیریت شرکت‌ها</h1>

    <div class="bg-white rounded-xl shadow p-4 mb-4 flex flex-col sm:flex-row gap-3 sm:items-center">
      <div class="relative flex-1">
        <Search :size="16" class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          v-model="search"
          type="text"
          placeholder="جستجو بر اساس نام شرکت، شماره ثبت یا شناسه ملی"
          class="w-full rounded-lg border border-gray-300 pr-9 pl-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>
      <select
        v-model="statusFilter"
        class="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
      >
        <option v-for="opt in filterOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
      </select>
    </div>

    <div v-if="loading" class="text-gray-500 text-sm">در حال بارگذاری...</div>
    <div v-else-if="errorMessage" class="bg-white rounded-xl shadow p-6 text-sm text-red-600">
      {{ errorMessage }}
    </div>
    <div v-else-if="items.length === 0" class="bg-white rounded-xl shadow p-8 text-center text-gray-400 text-sm">
      شرکتی یافت نشد.
    </div>

    <div v-else class="bg-white rounded-xl shadow overflow-x-auto">
      <table class="w-full text-sm text-right">
        <thead class="bg-gray-50 text-gray-500">
          <tr>
            <th class="px-4 py-3 font-medium">نام شرکت</th>
            <th class="px-4 py-3 font-medium">شماره ثبت</th>
            <th class="px-4 py-3 font-medium">شناسه ملی</th>
            <th class="px-4 py-3 font-medium">وضعیت</th>
            <th class="px-4 py-3 font-medium">تاریخ ثبت</th>
            <th class="px-4 py-3 font-medium">محدوده فعالیت</th>
            <th class="px-4 py-3 font-medium">Dispatch</th>
            <th class="px-4 py-3 font-medium">عملیات</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="company in items" :key="company.id" class="border-t border-gray-100">
            <td class="px-4 py-3 font-medium text-gray-800">{{ company.name }}</td>
            <td class="px-4 py-3 text-gray-500 font-mono text-xs">{{ company.registrationNumber }}</td>
            <td class="px-4 py-3 text-gray-500 font-mono text-xs">{{ company.nationalId }}</td>
            <td class="px-4 py-3">
              <span class="text-xs px-2 py-1 rounded-full" :class="statusBadgeClass[company.status]">
                {{ COMPANY_STATUS_LABELS[company.status] }}
              </span>
            </td>
            <td class="px-4 py-3 text-gray-500">{{ formatDate(company.createdAt) }}</td>
            <td class="px-4 py-3 text-gray-500">{{ company._count.serviceAreas }}</td>
            <td class="px-4 py-3 text-gray-500">{{ company._count.dispatches }}</td>
            <td class="px-4 py-3">
              <button
                @click="router.push(`/admin/companies/${company.id}`)"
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
