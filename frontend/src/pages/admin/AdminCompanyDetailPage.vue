<script setup lang="ts">
import AdminLayout from '@/layouts/AdminLayout.vue';
import * as adminService from '@/services/admin.service';
import { COMPANY_STATUS_LABELS, type CompanyStatus } from '@/types/company';
import { COMPANY_STATUS_TRANSITIONS, type AdminCompanyDetail } from '@/types/admin';
import { ArrowRight } from 'lucide-vue-next';
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();
const companyId = route.params.id as string;

const detail = ref<AdminCompanyDetail | null>(null);
const loading = ref(true);
const errorMessage = ref('');

const showStatusModal = ref(false);
const targetStatus = ref<CompanyStatus | null>(null);
const statusReason = ref('');
const statusError = ref('');
const savingStatus = ref(false);

const availableTransitions = computed<CompanyStatus[]>(() =>
  detail.value ? COMPANY_STATUS_TRANSITIONS[detail.value.company.status] : [],
);

const statusButtonLabels: Record<CompanyStatus, string> = {
  ACTIVE: 'فعال‌سازی',
  SUSPENDED: 'تعلیق',
  REJECTED: 'رد کردن',
  PENDING: 'بازگشت به در انتظار تأیید',
};

async function load() {
  loading.value = true;
  errorMessage.value = '';
  try {
    detail.value = await adminService.getCompany(companyId);
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.error?.message ?? 'دریافت اطلاعات شرکت با خطا مواجه شد.';
  } finally {
    loading.value = false;
  }
}

onMounted(load);

function openStatusModal(status: CompanyStatus) {
  targetStatus.value = status;
  statusReason.value = '';
  statusError.value = '';
  showStatusModal.value = true;
}

async function confirmStatusChange() {
  if (!targetStatus.value) return;
  savingStatus.value = true;
  statusError.value = '';
  try {
    await adminService.updateCompanyStatus(companyId, targetStatus.value, statusReason.value || undefined);
    showStatusModal.value = false;
    await load();
  } catch (err: any) {
    statusError.value = err?.response?.data?.error?.message ?? 'تغییر وضعیت شرکت با خطا مواجه شد.';
  } finally {
    savingStatus.value = false;
  }
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString('fa-IR');
}
</script>

<template>
  <AdminLayout>
    <button
      @click="router.push('/admin/companies')"
      class="flex items-center gap-1 text-sm text-gray-500 hover:text-primary-600 mb-4 transition"
    >
      <ArrowRight :size="16" />
      بازگشت به لیست شرکت‌ها
    </button>

    <div v-if="loading" class="text-gray-500 text-sm">در حال بارگذاری...</div>
    <div v-else-if="errorMessage" class="bg-white rounded-xl shadow p-6 text-sm text-red-600">
      {{ errorMessage }}
    </div>

    <div v-else-if="detail" class="space-y-6">
      <!-- اطلاعات شرکت -->
      <div class="bg-white rounded-xl shadow p-6">
        <div class="flex items-center justify-between mb-4">
          <h1 class="text-xl font-bold text-gray-800">{{ detail.company.name }}</h1>
          <span class="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600">
            {{ COMPANY_STATUS_LABELS[detail.company.status] }}
          </span>
        </div>

        <div class="grid sm:grid-cols-2 gap-4 text-sm">
          <div><p class="text-gray-400 mb-1">شماره ثبت</p><p class="text-gray-800">{{ detail.company.registrationNumber }}</p></div>
          <div><p class="text-gray-400 mb-1">شناسه ملی</p><p class="text-gray-800">{{ detail.company.nationalId }}</p></div>
          <div><p class="text-gray-400 mb-1">ایمیل</p><p class="text-gray-800">{{ detail.company.email ?? '—' }}</p></div>
          <div><p class="text-gray-400 mb-1">تلفن</p><p class="text-gray-800">{{ detail.company.phone ?? '—' }}</p></div>
          <div><p class="text-gray-400 mb-1">آدرس</p><p class="text-gray-800">{{ detail.company.address ?? '—' }}</p></div>
          <div><p class="text-gray-400 mb-1">تاریخ ثبت</p><p class="text-gray-800">{{ formatDate(detail.company.createdAt) }}</p></div>
          <div v-if="detail.company.description" class="sm:col-span-2">
            <p class="text-gray-400 mb-1">توضیحات</p><p class="text-gray-800">{{ detail.company.description }}</p>
          </div>
          <div v-if="detail.company.statusReason" class="sm:col-span-2">
            <p class="text-gray-400 mb-1">دلیل آخرین تغییر وضعیت</p>
            <p class="text-gray-800">{{ detail.company.statusReason }}</p>
          </div>
        </div>

        <div v-if="availableTransitions.length" class="flex items-center gap-3 mt-5 pt-5 border-t border-gray-100">
          <button
            v-for="status in availableTransitions"
            :key="status"
            @click="openStatusModal(status)"
            class="rounded-lg px-4 py-2 text-sm font-medium transition"
            :class="{
              'bg-green-600 hover:bg-green-700 text-white': status === 'ACTIVE',
              'bg-amber-600 hover:bg-amber-700 text-white': status === 'SUSPENDED',
              'bg-red-600 hover:bg-red-700 text-white': status === 'REJECTED',
              'bg-gray-100 hover:bg-gray-200 text-gray-700': status === 'PENDING',
            }"
          >
            {{ statusButtonLabels[status] }}
          </button>
        </div>
      </div>

      <!-- کاربران شرکت -->
      <div class="bg-white rounded-xl shadow p-6">
        <h2 class="font-bold text-gray-800 mb-4">کاربران شرکت</h2>
        <div v-if="detail.company.users.length === 0" class="text-sm text-gray-400">کاربری ثبت نشده است.</div>
        <ul v-else class="space-y-2 text-sm">
          <li v-for="u in detail.company.users" :key="u.id" class="flex items-center justify-between">
            <span class="text-gray-800">{{ u.fullName }}</span>
            <span class="text-gray-400 text-xs">{{ u.email }} · {{ u.phone ?? '—' }}</span>
          </li>
        </ul>
      </div>

      <!-- آمار -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div class="bg-white rounded-xl shadow p-4 text-center">
          <p class="text-2xl font-bold text-gray-800">{{ detail.stats.serviceAreaCount }}</p>
          <p class="text-xs text-gray-500 mt-1">محدوده فعالیت</p>
        </div>
        <div class="bg-white rounded-xl shadow p-4 text-center">
          <p class="text-2xl font-bold text-gray-800">{{ detail.stats.dispatchCount }}</p>
          <p class="text-xs text-gray-500 mt-1">درخواست‌های Dispatch‌شده</p>
        </div>
        <div class="bg-white rounded-xl shadow p-4 text-center">
          <p class="text-2xl font-bold text-green-600">{{ detail.stats.approvedApplicationsCount }}</p>
          <p class="text-xs text-gray-500 mt-1">تأییدشده</p>
        </div>
        <div class="bg-white rounded-xl shadow p-4 text-center">
          <p class="text-2xl font-bold text-red-600">{{ detail.stats.rejectedApplicationsCount }}</p>
          <p class="text-xs text-gray-500 mt-1">ردشده توسط این شرکت</p>
        </div>
      </div>

      <!-- محدوده‌های فعالیت -->
      <div class="bg-white rounded-xl shadow p-6">
        <h2 class="font-bold text-gray-800 mb-4">محدوده‌های فعالیت</h2>
        <div v-if="detail.company.serviceAreas.length === 0" class="text-sm text-gray-400">
          محدوده فعالیتی ثبت نشده است.
        </div>
        <ul v-else class="space-y-2 text-sm">
          <li
            v-for="area in detail.company.serviceAreas"
            :key="area.id"
            class="flex items-center justify-between border-b border-gray-50 pb-2 last:border-0"
          >
            <span class="text-gray-800">{{ area.name }}</span>
            <span
              class="text-xs px-2 py-1 rounded-full"
              :class="area.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'"
            >
              {{ area.status === 'ACTIVE' ? 'فعال' : 'غیرفعال' }}
            </span>
          </li>
        </ul>
      </div>
    </div>

    <!-- Modal تغییر وضعیت -->
    <div v-if="showStatusModal" class="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div class="bg-white rounded-xl shadow-lg p-6 w-full max-w-sm">
        <h3 class="font-bold text-gray-800 mb-3">
          {{ targetStatus ? statusButtonLabels[targetStatus] : '' }} شرکت «{{ detail?.company.name }}»
        </h3>
        <p class="text-sm text-gray-500 mb-3">
          آیا از این تغییر وضعیت مطمئن هستید؟ این عملیات بلافاصله اعمال می‌شود.
        </p>
        <label class="block text-sm mb-1 text-gray-600">دلیل (اختیاری)</label>
        <textarea
          v-model="statusReason"
          rows="3"
          class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
        ></textarea>
        <p v-if="statusError" class="text-sm text-red-600 mt-2">{{ statusError }}</p>
        <div class="flex items-center gap-3 mt-4">
          <button
            @click="confirmStatusChange"
            :disabled="savingStatus"
            class="bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white rounded-lg px-4 py-2 text-sm font-medium transition"
          >
            {{ savingStatus ? 'در حال ثبت...' : 'تأیید' }}
          </button>
          <button
            @click="showStatusModal = false"
            class="bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg px-4 py-2 text-sm font-medium transition"
          >
            انصراف
          </button>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>
