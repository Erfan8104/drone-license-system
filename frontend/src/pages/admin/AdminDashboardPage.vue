<script setup lang="ts">
import AdminLayout from '@/layouts/AdminLayout.vue';
import * as adminService from '@/services/admin.service';
import type { AdminDashboardSummary } from '@/types/admin';
import {
  Building2,
  CheckCircle2,
  Clock,
  FileStack,
  PauseCircle,
  Plane,
  UserCheck,
  UserX,
  Users,
  XCircle,
} from 'lucide-vue-next';
import { onMounted, ref } from 'vue';

const summary = ref<AdminDashboardSummary | null>(null);
const loading = ref(true);
const errorMessage = ref('');

onMounted(async () => {
  try {
    summary.value = await adminService.getDashboard();
  } catch (err: any) {
    errorMessage.value =
      err?.response?.data?.error?.message ?? 'دریافت خلاصه وضعیت با خطا مواجه شد.';
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <AdminLayout>
    <section
      class="dashboard-hero mb-8 overflow-hidden rounded-[28px] px-6 py-7 text-white sm:px-8"
    >
      <div class="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <p class="mb-2 text-xs font-bold tracking-[0.2em] text-cyan-200">OVERVIEW / ۱۴۰۵</p>
          <h1 class="text-2xl font-bold tracking-tight sm:text-3xl">نمای کلی سامانه</h1>
          <p class="mt-2 max-w-xl text-sm leading-7 text-slate-300">
            تصمیم‌های مهم را با یک نگاه دنبال کنید؛ از وضعیت شرکت‌ها تا سلامت ناوگان پهپادی.
          </p>
        </div>
        <div class="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
          <p class="text-[11px] text-slate-300">آخرین همگام‌سازی</p>
          <p class="mt-1 text-sm font-bold">همین لحظه</p>
        </div>
      </div>
    </section>

    <div v-if="loading" class="text-gray-500 text-sm">در حال بارگذاری...</div>
    <div v-else-if="errorMessage" class="bg-white rounded-xl shadow p-6 text-sm text-red-600">
      {{ errorMessage }}
    </div>

    <template v-else-if="summary">
      <h2 class="section-label">شرکت‌ها <span>COMPANIES</span></h2>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <div class="dashboard-card">
          <div class="p-2 rounded-lg bg-gray-50 inline-flex text-gray-600 mb-2">
            <Building2 :size="18" />
          </div>
          <p class="text-2xl font-bold text-gray-800">{{ summary.companies.total }}</p>
          <p class="text-xs text-gray-500 mt-1">مجموع شرکت‌ها</p>
        </div>
        <div class="dashboard-card">
          <div class="p-2 rounded-lg bg-amber-50 inline-flex text-amber-600 mb-2">
            <Clock :size="18" />
          </div>
          <p class="text-2xl font-bold text-gray-800">{{ summary.companies.pending }}</p>
          <p class="text-xs text-gray-500 mt-1">در انتظار تأیید</p>
        </div>
        <div class="dashboard-card">
          <div class="p-2 rounded-lg bg-green-50 inline-flex text-green-600 mb-2">
            <CheckCircle2 :size="18" />
          </div>
          <p class="text-2xl font-bold text-gray-800">{{ summary.companies.active }}</p>
          <p class="text-xs text-gray-500 mt-1">فعال</p>
        </div>
        <div class="dashboard-card">
          <div class="p-2 rounded-lg bg-red-50 inline-flex text-red-600 mb-2">
            <PauseCircle :size="18" />
          </div>
          <p class="text-2xl font-bold text-gray-800">{{ summary.companies.suspended }}</p>
          <p class="text-xs text-gray-500 mt-1">معلق</p>
        </div>
      </div>

      <h2 class="section-label">درخواست‌ها <span>APPLICATIONS</span></h2>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <div class="dashboard-card">
          <div class="p-2 rounded-lg bg-gray-50 inline-flex text-gray-600 mb-2">
            <FileStack :size="18" />
          </div>
          <p class="text-2xl font-bold text-gray-800">{{ summary.applications.total }}</p>
          <p class="text-xs text-gray-500 mt-1">مجموع درخواست‌ها</p>
        </div>
        <div class="dashboard-card">
          <div class="p-2 rounded-lg bg-sky-50 inline-flex text-sky-600 mb-2">
            <Clock :size="18" />
          </div>
          <p class="text-2xl font-bold text-gray-800">{{ summary.applications.dispatched }}</p>
          <p class="text-xs text-gray-500 mt-1">در حال بررسی شرکت‌ها</p>
        </div>
        <div class="dashboard-card">
          <div class="p-2 rounded-lg bg-green-50 inline-flex text-green-600 mb-2">
            <CheckCircle2 :size="18" />
          </div>
          <p class="text-2xl font-bold text-gray-800">{{ summary.applications.approved }}</p>
          <p class="text-xs text-gray-500 mt-1">تأییدشده</p>
        </div>
        <div class="dashboard-card">
          <div class="p-2 rounded-lg bg-rose-50 inline-flex text-rose-600 mb-2">
            <XCircle :size="18" />
          </div>
          <p class="text-2xl font-bold text-gray-800">{{ summary.applications.noCompanyFound }}</p>
          <p class="text-xs text-gray-500 mt-1">شرکتی پیدا نشد</p>
        </div>
      </div>

      <!-- Phase 7: کاربران -->
      <h2 class="section-label">کاربران <span>USERS</span></h2>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <div class="dashboard-card">
          <div class="p-2 rounded-lg bg-gray-50 inline-flex text-gray-600 mb-2">
            <Users :size="18" />
          </div>
          <p class="text-2xl font-bold text-gray-800">{{ summary.users.total }}</p>
          <p class="text-xs text-gray-500 mt-1">مجموع کاربران</p>
        </div>
        <div class="dashboard-card">
          <div class="p-2 rounded-lg bg-green-50 inline-flex text-green-600 mb-2">
            <UserCheck :size="18" />
          </div>
          <p class="text-2xl font-bold text-gray-800">{{ summary.users.active }}</p>
          <p class="text-xs text-gray-500 mt-1">فعال</p>
        </div>
        <div class="dashboard-card">
          <div class="p-2 rounded-lg bg-red-50 inline-flex text-red-600 mb-2">
            <UserX :size="18" />
          </div>
          <p class="text-2xl font-bold text-gray-800">{{ summary.users.inactive }}</p>
          <p class="text-xs text-gray-500 mt-1">غیرفعال</p>
        </div>
        <div class="dashboard-card">
          <p class="text-xs text-gray-500 mb-2">تفکیک نقش</p>
          <p class="text-[11px] text-gray-600 leading-5">
            متقاضی: {{ summary.users.byRole.applicant }} · شرکت:
            {{ summary.users.byRole.company }} · کارشناس: {{ summary.users.byRole.expert }} · ادمین:
            {{ summary.users.byRole.admin }}
          </p>
        </div>
      </div>

      <!-- Phase 7: پهپادها -->
      <h2 class="section-label">پهپادها <span>DRONES</span></h2>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div class="dashboard-card">
          <div class="p-2 rounded-lg bg-gray-50 inline-flex text-gray-600 mb-2">
            <Plane :size="18" />
          </div>
          <p class="text-2xl font-bold text-gray-800">{{ summary.drones.total }}</p>
          <p class="text-xs text-gray-500 mt-1">مجموع پهپادها</p>
        </div>
        <div class="dashboard-card">
          <div class="p-2 rounded-lg bg-amber-50 inline-flex text-amber-600 mb-2">
            <Clock :size="18" />
          </div>
          <p class="text-2xl font-bold text-gray-800">{{ summary.drones.pending }}</p>
          <p class="text-xs text-gray-500 mt-1">در انتظار بررسی</p>
        </div>
        <div class="dashboard-card">
          <div class="p-2 rounded-lg bg-green-50 inline-flex text-green-600 mb-2">
            <CheckCircle2 :size="18" />
          </div>
          <p class="text-2xl font-bold text-gray-800">{{ summary.drones.verified }}</p>
          <p class="text-xs text-gray-500 mt-1">تأییدشده</p>
        </div>
        <div class="dashboard-card">
          <div class="p-2 rounded-lg bg-red-50 inline-flex text-red-600 mb-2">
            <XCircle :size="18" />
          </div>
          <p class="text-2xl font-bold text-gray-800">{{ summary.drones.rejected }}</p>
          <p class="text-xs text-gray-500 mt-1">ردشده</p>
        </div>
      </div>
    </template>
  </AdminLayout>
</template>

<style scoped>
.dashboard-hero {
  position: relative;
  background: linear-gradient(115deg, #0d1b2a 0%, #173b4d 58%, #087f8c 100%);
  box-shadow: 0 22px 45px rgba(13, 27, 42, 0.14);
}

.dashboard-hero::after {
  position: absolute;
  top: -70px;
  left: 12%;
  width: 260px;
  height: 260px;
  border: 1px solid rgba(103, 232, 249, 0.22);
  border-radius: 50%;
  content: '';
}

.section-label {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
  color: #334155;
  font-size: 13px;
  font-weight: 800;
}

.section-label::before {
  width: 4px;
  height: 18px;
  border-radius: 999px;
  background: #06b6d4;
  content: '';
}

.section-label span {
  color: #94a3b8;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.15em;
}

.dashboard-card {
  min-height: 148px;
  border: 1px solid #e2e8f0;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.9);
  padding: 18px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.045);
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.dashboard-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 15px 30px rgba(15, 23, 42, 0.09);
}
</style>
