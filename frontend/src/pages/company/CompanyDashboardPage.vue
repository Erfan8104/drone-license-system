<script setup lang="ts">
import CompanyLayout from '@/layouts/CompanyLayout.vue';
import { useCompanyStore } from '@/stores/company.store';
import { COMPANY_STATUS_LABELS } from '@/types/company';
import { CheckCircle2, Clock, Eye, FileStack, MapPinned, XCircle } from 'lucide-vue-next';
import { onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';

const companyStore = useCompanyStore();
const router = useRouter();

const activeAreasCount = computed(
  () => companyStore.serviceAreas.filter((a) => a.status === 'ACTIVE').length,
);
// بعد از loadDashboard
async function loadDashboard() {
  await companyStore.fetchProfile();
  await companyStore.fetchDashboardStats();
  await companyStore.fetchServiceAreas(); // اضافه شد
}

onMounted(() => {
  loadDashboard();
});

const cards = [
  {
    key: 'pending',
    label: 'درخواست‌های جدید',
    icon: Clock,
    color: 'text-blue-600 bg-blue-50',
    status: 'PENDING',
  },
  {
    key: 'viewed',
    label: 'مشاهده‌شده',
    icon: Eye,
    color: 'text-amber-600 bg-amber-50',
    status: 'VIEWED',
  },
  {
    key: 'approved',
    label: 'تأییدشده',
    icon: CheckCircle2,
    color: 'text-green-600 bg-green-50',
    status: 'APPROVED',
  },
  {
    key: 'rejected',
    label: 'ردشده',
    icon: XCircle,
    color: 'text-red-600 bg-red-50',
    status: 'REJECTED',
  },
] as const;

function goToApplications(status?: string) {
  if (status) {
    router.push({ path: '/company/applications', query: { status } });
  } else {
    router.push('/company/applications');
  }
}
</script>

<template>
  <CompanyLayout>
    <div
      v-if="companyStore.error"
      class="mb-6 flex items-center justify-between gap-3 text-sm bg-red-50 text-red-700 rounded-xl p-4"
    >
      <span>{{ companyStore.error }}</span>
      <button
        type="button"
        class="shrink-0 text-red-700 font-medium underline hover:no-underline"
        @click="loadDashboard"
      >
        تلاش مجدد
      </button>
    </div>

    <!-- هدر وضعیت شرکت -->
    <div class="bg-white rounded-xl shadow p-6 mb-6">
      <div class="flex items-start justify-between gap-4">
        <div>
          <h1 class="text-xl font-bold text-gray-800">
            {{ companyStore.profile?.name ?? 'داشبورد شرکت' }}
          </h1>
          <p class="text-sm text-gray-500 mt-1">
            وضعیت شرکت:
            <span
              class="font-medium"
              :class="{
                'text-green-600': companyStore.profile?.status === 'ACTIVE',
                'text-amber-600': companyStore.profile?.status === 'PENDING',
                'text-red-600':
                  companyStore.profile?.status === 'SUSPENDED' ||
                  companyStore.profile?.status === 'REJECTED',
              }"
            >
              {{ companyStore.profile ? COMPANY_STATUS_LABELS[companyStore.profile.status] : '—' }}
            </span>
          </p>
        </div>
      </div>

      <!-- هشدار وضعیت غیرفعال -->
      <div
        v-if="companyStore.profile && companyStore.profile.status !== 'ACTIVE'"
        class="mt-4 text-sm bg-amber-50 text-amber-800 rounded-lg p-3 space-y-1"
      >
        <p v-if="companyStore.profile.status === 'PENDING'">
          حساب شرکت شما هنوز توسط مدیر سیستم تأیید نشده است. تا زمان تأیید، درخواستی دریافت نخواهید
          کرد.
        </p>
        <p v-else-if="companyStore.profile.status === 'SUSPENDED'">
          حساب شرکت شما تعلیق شده است و امکان دریافت/بررسی درخواست جدید وجود ندارد.
          <template v-if="companyStore.profile.statusReason">
            <br />
            <span class="font-medium">دلیل:</span> {{ companyStore.profile.statusReason }}
          </template>
        </p>
        <p v-else>
          حساب شرکت شما در وضعیت فعال نیست و امکان دریافت درخواست وجود ندارد.
          <template v-if="companyStore.profile.statusReason">
            <br />
            <span class="font-medium">دلیل:</span> {{ companyStore.profile.statusReason }}
          </template>
        </p>
      </div>
    </div>

    <!-- کارت‌های آماری (کلیک‌پذیر) -->
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
      <button
        v-for="card in cards"
        :key="card.key"
        type="button"
        class="bg-white rounded-xl shadow p-4 text-right hover:shadow-md hover:ring-2 hover:ring-primary-100 transition cursor-pointer"
        @click="goToApplications(card.status)"
      >
        <div class="flex items-center gap-2 mb-2" :class="card.color.split(' ')[0]">
          <div class="p-2 rounded-lg" :class="card.color">
            <component :is="card.icon" :size="18" />
          </div>
        </div>
        <p class="text-2xl font-bold text-gray-800">{{ companyStore.stats[card.key] }}</p>
        <p class="text-xs text-gray-500 mt-1">{{ card.label }}</p>
      </button>
    </div>

    <!-- وضعیت محدوده‌های فعالیت -->
    <div
      class="bg-white rounded-xl shadow p-4 mb-6 flex flex-wrap items-center justify-between gap-3"
    >
      <div class="text-sm">
        <span class="text-gray-500">محدوده‌های فعال:</span>
        <span class="font-bold text-gray-800 mr-1">{{ activeAreasCount }}</span>
        <span class="text-gray-400">از {{ companyStore.serviceAreas.length }}</span>
      </div>
      <p
        v-if="activeAreasCount === 0"
        class="text-xs text-amber-700 bg-amber-50 rounded-lg px-3 py-1.5"
      >
        بدون محدوده فعال، درخواست جدیدی دریافت نخواهید کرد.
      </p>
      <RouterLink
        v-else
        to="/company/service-areas"
        class="text-xs text-primary-600 hover:text-primary-700 font-medium"
      >
        مدیریت محدوده‌ها
      </RouterLink>
    </div>

    <!-- اکشن‌های سریع -->
    <div class="grid sm:grid-cols-2 gap-4">
      <button
        type="button"
        class="flex items-center gap-2 justify-center bg-white rounded-xl shadow p-4 text-primary-700 hover:bg-primary-50 transition text-sm font-medium"
        @click="goToApplications()"
      >
        <FileStack :size="18" />
        مشاهده همه درخواست‌ها ({{ companyStore.stats.total }})
      </button>

      <RouterLink
        to="/company/service-areas"
        class="flex items-center gap-2 justify-center bg-white rounded-xl shadow p-4 text-primary-700 hover:bg-primary-50 transition text-sm font-medium"
      >
        <MapPinned :size="18" />
        مدیریت محدوده‌های فعالیت
      </RouterLink>
    </div>
  </CompanyLayout>
</template>
