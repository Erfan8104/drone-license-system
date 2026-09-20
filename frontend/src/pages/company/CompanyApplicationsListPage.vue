<script setup lang="ts">
import CompanyLayout from '@/layouts/CompanyLayout.vue';
import * as companyService from '@/services/company.service';
import { useCompanyStore } from '@/stores/company.store';
import { ACTIVITY_TYPE_LABELS } from '@/types/application';
import { DISPATCH_STATUS_LABELS, type DispatchStatus } from '@/types/company';
import { exportCompanyApplicationPdf } from '@/utils/exportCompanyApplicationPdf';
import { Download, Eye, Search } from 'lucide-vue-next';
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const companyStore = useCompanyStore();
const router = useRouter();
const route = useRoute();

const searchInput = ref('');
let searchTimer: ReturnType<typeof setTimeout> | null = null;

const STATUS_OPTIONS: Array<{ value: DispatchStatus | ''; label: string }> = [
  { value: '', label: 'همه وضعیت‌ها' },
  { value: 'PENDING', label: DISPATCH_STATUS_LABELS.PENDING },
  { value: 'VIEWED', label: DISPATCH_STATUS_LABELS.VIEWED },
  { value: 'APPROVED', label: DISPATCH_STATUS_LABELS.APPROVED },
  { value: 'REJECTED', label: DISPATCH_STATUS_LABELS.REJECTED },
  { value: 'CLOSED', label: DISPATCH_STATUS_LABELS.CLOSED },
];

const badgeClass: Record<DispatchStatus, string> = {
  PENDING: 'bg-blue-100 text-blue-700',
  VIEWED: 'bg-amber-100 text-amber-700',
  APPROVED: 'bg-green-100 text-green-700',
  REJECTED: 'bg-red-100 text-red-700',
  CLOSED: 'bg-gray-100 text-gray-500',
};

onMounted(() => {
  const statusFromQuery = (route.query.status as string) || null;
  const searchFromQuery = (route.query.search as string) || '';
  const validStatuses = ['PENDING', 'VIEWED', 'APPROVED', 'REJECTED', 'CLOSED'];
  const initialStatus =
    statusFromQuery && validStatuses.includes(statusFromQuery)
      ? (statusFromQuery as DispatchStatus)
      : null;

  searchInput.value = searchFromQuery;
  companyStore.fetchApplications({
    page: 1,
    status: initialStatus,
    search: searchFromQuery || null,
  });
});

function syncQuery(status: DispatchStatus | null, search: string) {
  const query: Record<string, string> = {};
  if (status) query.status = status;
  if (search.trim()) query.search = search.trim();
  router.replace({ query });
}

function onFilterChange(event: Event) {
  const value = (event.target as HTMLSelectElement).value as DispatchStatus | '';
  const status = value === '' ? null : value;
  syncQuery(status, searchInput.value);
  companyStore.fetchApplications({
    page: 1,
    status,
    search: searchInput.value || null,
  });
}

function onSearchInput() {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    syncQuery(companyStore.statusFilter, searchInput.value);
    companyStore.fetchApplications({
      page: 1,
      status: companyStore.statusFilter,
      search: searchInput.value || null,
    });
  }, 400);
}

function clearSearch() {
  searchInput.value = '';
  syncQuery(companyStore.statusFilter, '');
  companyStore.fetchApplications({
    page: 1,
    status: companyStore.statusFilter,
    search: null,
  });
}

function goToPage(page: number) {
  if (page < 1 || page > companyStore.applicationsMeta.totalPages) return;
  companyStore.fetchApplications({
    page,
    status: companyStore.statusFilter,
    search: companyStore.searchFilter || null,
  });
}

function formatDate(value: string | null): string {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('fa-IR');
}

function formatDateTime(value: string | null): string {
  if (!value) return '—';
  return new Date(value).toLocaleString('fa-IR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function openDetail(applicationId: string) {
  router.push(`/company/applications/${applicationId}`);
}

async function exportDispatchPdf(dispatch: (typeof companyStore.applications)[number]) {
  try {
    const detail = await companyService.getApplication(dispatch.applicationId);
    await exportCompanyApplicationPdf(detail);
  } catch {
    alert('دریافت اطلاعات کامل و ساخت فایل PDF با خطا مواجه شد. لطفاً دوباره تلاش کنید.');
  }
}
</script>

<template>
  <CompanyLayout>
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
      <div>
        <h1 class="text-xl font-bold text-gray-800">درخواست‌های ارسال‌شده به شرکت</h1>
        <p v-if="!companyStore.loading" class="text-sm text-gray-500 mt-1">
          مجموع:
          <span class="font-medium text-gray-700">{{ companyStore.applicationsMeta.total }}</span>
          درخواست
          <template v-if="companyStore.statusFilter">
            · فیلتر:
            <span class="font-medium text-gray-700">
              {{ DISPATCH_STATUS_LABELS[companyStore.statusFilter] }}
            </span>
          </template>
          <template v-if="companyStore.searchFilter">
            · جستجو:
            <span class="font-medium text-gray-700">«{{ companyStore.searchFilter }}»</span>
          </template>
        </p>
      </div>

      <div class="flex flex-col sm:flex-row gap-2 sm:items-center w-full sm:w-auto">
        <div class="relative w-full sm:w-56">
          <Search
            :size="16"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
          />
          <input
            v-model="searchInput"
            type="search"
            placeholder="جستجو نام یا شماره..."
            class="w-full border border-gray-200 rounded-lg text-sm pr-9 pl-8 py-2 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
            @input="onSearchInput"
          />
          <button
            v-if="searchInput"
            type="button"
            class="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 hover:text-gray-600"
            @click="clearSearch"
          >
            ✕
          </button>
        </div>

        <select
          class="border border-gray-200 rounded-lg text-sm px-3 py-2 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
          :value="companyStore.statusFilter ?? ''"
          @change="onFilterChange"
        >
          <option v-for="opt in STATUS_OPTIONS" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </option>
        </select>
      </div>
    </div>

    <div v-if="companyStore.loading" class="text-gray-500 text-sm py-8 text-center">
      در حال بارگذاری...
    </div>

    <div v-else-if="companyStore.error" class="bg-red-50 text-red-700 rounded-xl p-4 text-sm">
      {{ companyStore.error }}
    </div>

    <div
      v-else-if="companyStore.applications.length === 0"
      class="bg-white rounded-xl shadow p-10 text-center"
    >
      <p class="text-gray-500 text-sm mb-1">هیچ درخواستی با این فیلتر یافت نشد.</p>
      <p class="text-gray-400 text-xs">
        در صورت فعال بودن شرکت و تعریف محدوده فعالیت، درخواست‌های جدید اینجا نمایش داده می‌شوند.
      </p>
    </div>

    <template v-else>
      <!-- دسکتاپ: جدول -->
      <div class="hidden md:block bg-white rounded-xl shadow overflow-x-auto">
        <table class="w-full text-sm text-right">
          <thead class="bg-gray-50 text-gray-500">
            <tr>
              <th class="px-4 py-3 font-medium">شماره درخواست</th>
              <th class="px-4 py-3 font-medium">نام متقاضی</th>
              <th class="px-4 py-3 font-medium">نوع فعالیت</th>
              <th class="px-4 py-3 font-medium">تاریخ پرواز</th>
              <th class="px-4 py-3 font-medium">وضعیت</th>
              <th class="px-4 py-3 font-medium">تاریخ دریافت</th>
              <th class="px-4 py-3 font-medium">عملیات</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="dispatch in companyStore.applications"
              :key="dispatch.id"
              class="border-t border-gray-100 hover:bg-gray-50/80 transition"
            >
              <td class="px-4 py-3 text-gray-500 font-mono text-xs">
                {{ dispatch.applicationId.slice(0, 8) }}…
              </td>
              <td class="px-4 py-3">
                <p class="font-medium text-gray-800">
                  {{ dispatch.application.applicant.fullName }}
                </p>
                <p class="text-xs text-gray-400 mt-0.5">
                  {{ dispatch.application.applicant.phone ?? dispatch.application.applicant.email }}
                </p>
              </td>
              <td class="px-4 py-3">
                {{
                  dispatch.application.activityType
                    ? ACTIVITY_TYPE_LABELS[dispatch.application.activityType]
                    : '—'
                }}
              </td>
              <td class="px-4 py-3">
                <p>{{ formatDate(dispatch.application.flightDate) }}</p>
                <p v-if="dispatch.application.flightTimeFrom" class="text-xs text-gray-400 mt-0.5">
                  {{ dispatch.application.flightTimeFrom }}
                  <template v-if="dispatch.application.flightTimeTo">
                    تا {{ dispatch.application.flightTimeTo }}
                  </template>
                </p>
              </td>
              <td class="px-4 py-3">
                <span
                  class="text-xs px-2.5 py-1 rounded-full font-medium"
                  :class="badgeClass[dispatch.status]"
                >
                  {{ DISPATCH_STATUS_LABELS[dispatch.status] }}
                </span>
              </td>
              <td class="px-4 py-3 text-gray-500 text-xs">
                {{ formatDateTime(dispatch.assignedAt) }}
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    class="inline-flex items-center gap-1 text-primary-600 hover:text-primary-700 text-xs font-medium transition"
                    @click="openDetail(dispatch.applicationId)"
                  >
                    <Eye :size="14" />
                    مشاهده
                  </button>
                  <button
                    type="button"
                    class="inline-flex items-center gap-1 text-emerald-600 hover:text-emerald-700 text-xs font-medium transition"
                    @click.stop="exportDispatchPdf(dispatch)"
                  >
                    <Download :size="14" />
                    PDF
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- موبایل: کارت -->
      <div class="md:hidden space-y-3">
        <article
          v-for="dispatch in companyStore.applications"
          :key="dispatch.id"
          class="bg-white rounded-xl shadow p-4 active:bg-gray-50 transition"
          role="button"
          tabindex="0"
          @click="openDetail(dispatch.applicationId)"
          @keydown.enter="openDetail(dispatch.applicationId)"
        >
          <div class="flex items-start justify-between gap-3 mb-3">
            <div class="min-w-0">
              <p class="font-medium text-gray-800 truncate">
                {{ dispatch.application.applicant.fullName }}
              </p>
              <p class="text-xs text-gray-400 mt-0.5 font-mono">
                {{ dispatch.applicationId.slice(0, 8) }}…
              </p>
            </div>
            <span
              class="shrink-0 text-xs px-2.5 py-1 rounded-full font-medium"
              :class="badgeClass[dispatch.status]"
            >
              {{ DISPATCH_STATUS_LABELS[dispatch.status] }}
            </span>
          </div>

          <div class="grid grid-cols-2 gap-2 text-xs text-gray-600 mb-3">
            <div>
              <p class="text-gray-400 mb-0.5">نوع فعالیت</p>
              <p>
                {{
                  dispatch.application.activityType
                    ? ACTIVITY_TYPE_LABELS[dispatch.application.activityType]
                    : '—'
                }}
              </p>
            </div>
            <div>
              <p class="text-gray-400 mb-0.5">تاریخ پرواز</p>
              <p>{{ formatDate(dispatch.application.flightDate) }}</p>
            </div>
            <div class="col-span-2">
              <p class="text-gray-400 mb-0.5">تاریخ دریافت</p>
              <p>{{ formatDateTime(dispatch.assignedAt) }}</p>
            </div>
          </div>

          <div class="flex items-center justify-end gap-2 border-t border-gray-100 pt-3">
            <button
              type="button"
              class="inline-flex items-center gap-1 text-primary-600 text-xs font-medium"
              @click.stop="openDetail(dispatch.applicationId)"
            >
              <Eye :size="14" />
              مشاهده جزئیات
            </button>
            <button
              type="button"
              class="inline-flex items-center gap-1 text-emerald-600 text-xs font-medium"
              @click.stop="exportDispatchPdf(dispatch)"
            >
              <Download :size="14" />
              خروجی PDF
            </button>
          </div>
        </article>
      </div>

      <!-- Pagination -->
      <div
        v-if="companyStore.applicationsMeta.totalPages > 1"
        class="flex items-center justify-between mt-4 text-sm text-gray-500 flex-wrap gap-3"
      >
        <span>
          صفحه {{ companyStore.applicationsMeta.page }} از
          {{ companyStore.applicationsMeta.totalPages }}
          (مجموع {{ companyStore.applicationsMeta.total }} درخواست)
        </span>
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="px-3 py-1.5 rounded-lg border border-gray-200 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 transition"
            :disabled="companyStore.applicationsMeta.page <= 1"
            @click="goToPage(companyStore.applicationsMeta.page - 1)"
          >
            قبلی
          </button>
          <button
            type="button"
            class="px-3 py-1.5 rounded-lg border border-gray-200 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 transition"
            :disabled="
              companyStore.applicationsMeta.page >= companyStore.applicationsMeta.totalPages
            "
            @click="goToPage(companyStore.applicationsMeta.page + 1)"
          >
            بعدی
          </button>
        </div>
      </div>
    </template>
  </CompanyLayout>
</template>
