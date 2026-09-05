<script setup lang="ts">
import AdminLayout from '@/layouts/AdminLayout.vue';
import * as adminService from '@/services/admin.service';
import { APPLICATION_STATUS_LABELS, type ApplicationStatus } from '@/types/application';
import type { AdminApplicationListItem, Pagination } from '@/types/admin';
import { onMounted, ref, watch } from 'vue';

const items = ref<AdminApplicationListItem[]>([]);
const pagination = ref<Pagination | null>(null);
const loading = ref(true);
const errorMessage = ref('');

const statusFilter = ref<ApplicationStatus | ''>('');
const applicantSearch = ref('');
const page = ref(1);

const statusOptions: { value: ApplicationStatus | ''; label: string }[] = [
  { value: '', label: 'همه وضعیت‌ها' },
  ...(Object.entries(APPLICATION_STATUS_LABELS) as [ApplicationStatus, string][]).map(
    ([value, label]) => ({ value, label }),
  ),
];

let searchDebounce: ReturnType<typeof setTimeout> | null = null;

async function load() {
  loading.value = true;
  errorMessage.value = '';
  try {
    const result = await adminService.listApplications({
      page: page.value,
      pageSize: 20,
      status: statusFilter.value || undefined,
      applicantSearch: applicantSearch.value || undefined,
    });
    items.value = result.items;
    pagination.value = result.pagination;
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.error?.message ?? 'دریافت لیست درخواست‌ها با خطا مواجه شد.';
  } finally {
    loading.value = false;
  }
}

onMounted(load);

watch(statusFilter, () => {
  page.value = 1;
  load();
});

watch(applicantSearch, () => {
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

function formatDate(value: string | null): string {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('fa-IR');
}
</script>

<template>
  <AdminLayout>
    <h1 class="text-xl font-bold text-gray-800 mb-6">نظارت بر درخواست‌ها</h1>

    <div class="bg-white rounded-xl shadow p-4 mb-4 flex flex-col sm:flex-row gap-3 sm:items-center">
      <input
        v-model="applicantSearch"
        type="text"
        placeholder="جستجو بر اساس نام یا ایمیل متقاضی"
        class="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
      />
      <select
        v-model="statusFilter"
        class="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
      >
        <option v-for="opt in statusOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
      </select>
    </div>

    <div v-if="loading" class="text-gray-500 text-sm">در حال بارگذاری...</div>
    <div v-else-if="errorMessage" class="bg-white rounded-xl shadow p-6 text-sm text-red-600">
      {{ errorMessage }}
    </div>
    <div v-else-if="items.length === 0" class="bg-white rounded-xl shadow p-8 text-center text-gray-400 text-sm">
      درخواستی یافت نشد.
    </div>

    <div v-else class="bg-white rounded-xl shadow overflow-x-auto">
      <table class="w-full text-sm text-right">
        <thead class="bg-gray-50 text-gray-500">
          <tr>
            <th class="px-4 py-3 font-medium">شماره درخواست</th>
            <th class="px-4 py-3 font-medium">متقاضی</th>
            <th class="px-4 py-3 font-medium">وضعیت</th>
            <th class="px-4 py-3 font-medium">تعداد Dispatch</th>
            <th class="px-4 py-3 font-medium">شرکت تأییدکننده</th>
            <th class="px-4 py-3 font-medium">تاریخ ثبت</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="app in items" :key="app.id" class="border-t border-gray-100">
            <td class="px-4 py-3 text-gray-500 font-mono text-xs">{{ app.id.slice(0, 8) }}</td>
            <td class="px-4 py-3">
              <p class="text-gray-800">{{ app.applicant.fullName }}</p>
              <p class="text-gray-400 text-xs">{{ app.applicant.email }}</p>
            </td>
            <td class="px-4 py-3 text-gray-600">{{ APPLICATION_STATUS_LABELS[app.status] }}</td>
            <td class="px-4 py-3 text-gray-500">{{ app._count.dispatches }}</td>
            <td class="px-4 py-3 text-gray-600">{{ app.approvedCompany?.name ?? '—' }}</td>
            <td class="px-4 py-3 text-gray-500">{{ formatDate(app.createdAt) }}</td>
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
