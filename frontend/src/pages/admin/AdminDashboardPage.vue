<script setup lang="ts">
import AdminLayout from '@/layouts/AdminLayout.vue';
import * as adminService from '@/services/admin.service';
import type { AdminDashboardSummary } from '@/types/admin';
import { Building2, CheckCircle2, Clock, FileStack, PauseCircle, XCircle } from 'lucide-vue-next';
import { onMounted, ref } from 'vue';

const summary = ref<AdminDashboardSummary | null>(null);
const loading = ref(true);
const errorMessage = ref('');

onMounted(async () => {
  try {
    summary.value = await adminService.getDashboard();
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.error?.message ?? 'دریافت خلاصه وضعیت با خطا مواجه شد.';
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <AdminLayout>
    <h1 class="text-xl font-bold text-gray-800 mb-6">داشبورد مدیریت</h1>

    <div v-if="loading" class="text-gray-500 text-sm">در حال بارگذاری...</div>
    <div v-else-if="errorMessage" class="bg-white rounded-xl shadow p-6 text-sm text-red-600">
      {{ errorMessage }}
    </div>

    <template v-else-if="summary">
      <h2 class="text-sm font-medium text-gray-500 mb-3">شرکت‌ها</h2>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <div class="bg-white rounded-xl shadow p-4">
          <div class="p-2 rounded-lg bg-gray-50 inline-flex text-gray-600 mb-2"><Building2 :size="18" /></div>
          <p class="text-2xl font-bold text-gray-800">{{ summary.companies.total }}</p>
          <p class="text-xs text-gray-500 mt-1">مجموع شرکت‌ها</p>
        </div>
        <div class="bg-white rounded-xl shadow p-4">
          <div class="p-2 rounded-lg bg-amber-50 inline-flex text-amber-600 mb-2"><Clock :size="18" /></div>
          <p class="text-2xl font-bold text-gray-800">{{ summary.companies.pending }}</p>
          <p class="text-xs text-gray-500 mt-1">در انتظار تأیید</p>
        </div>
        <div class="bg-white rounded-xl shadow p-4">
          <div class="p-2 rounded-lg bg-green-50 inline-flex text-green-600 mb-2"><CheckCircle2 :size="18" /></div>
          <p class="text-2xl font-bold text-gray-800">{{ summary.companies.active }}</p>
          <p class="text-xs text-gray-500 mt-1">فعال</p>
        </div>
        <div class="bg-white rounded-xl shadow p-4">
          <div class="p-2 rounded-lg bg-red-50 inline-flex text-red-600 mb-2"><PauseCircle :size="18" /></div>
          <p class="text-2xl font-bold text-gray-800">{{ summary.companies.suspended }}</p>
          <p class="text-xs text-gray-500 mt-1">معلق</p>
        </div>
      </div>

      <h2 class="text-sm font-medium text-gray-500 mb-3">درخواست‌ها</h2>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div class="bg-white rounded-xl shadow p-4">
          <div class="p-2 rounded-lg bg-gray-50 inline-flex text-gray-600 mb-2"><FileStack :size="18" /></div>
          <p class="text-2xl font-bold text-gray-800">{{ summary.applications.total }}</p>
          <p class="text-xs text-gray-500 mt-1">مجموع درخواست‌ها</p>
        </div>
        <div class="bg-white rounded-xl shadow p-4">
          <div class="p-2 rounded-lg bg-sky-50 inline-flex text-sky-600 mb-2"><Clock :size="18" /></div>
          <p class="text-2xl font-bold text-gray-800">{{ summary.applications.dispatched }}</p>
          <p class="text-xs text-gray-500 mt-1">در حال بررسی شرکت‌ها</p>
        </div>
        <div class="bg-white rounded-xl shadow p-4">
          <div class="p-2 rounded-lg bg-green-50 inline-flex text-green-600 mb-2"><CheckCircle2 :size="18" /></div>
          <p class="text-2xl font-bold text-gray-800">{{ summary.applications.approved }}</p>
          <p class="text-xs text-gray-500 mt-1">تأییدشده</p>
        </div>
        <div class="bg-white rounded-xl shadow p-4">
          <div class="p-2 rounded-lg bg-rose-50 inline-flex text-rose-600 mb-2"><XCircle :size="18" /></div>
          <p class="text-2xl font-bold text-gray-800">{{ summary.applications.noCompanyFound }}</p>
          <p class="text-xs text-gray-500 mt-1">شرکتی پیدا نشد</p>
        </div>
      </div>
    </template>
  </AdminLayout>
</template>
