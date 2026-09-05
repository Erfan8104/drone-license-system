<script setup lang="ts">
import CompanyLayout from '@/layouts/CompanyLayout.vue';
import { useCompanyStore } from '@/stores/company.store';
import { COMPANY_STATUS_LABELS } from '@/types/company';
import { CheckCircle2, Clock, Eye, FileStack, XCircle } from 'lucide-vue-next';
import { onMounted } from 'vue';

const companyStore = useCompanyStore();

onMounted(() => {
  companyStore.fetchProfile();
  companyStore.fetchApplications();
});

const cards = [
  { key: 'pending', label: 'درخواست‌های جدید', icon: Clock, color: 'text-blue-600 bg-blue-50' },
  { key: 'viewed', label: 'مشاهده‌شده', icon: Eye, color: 'text-amber-600 bg-amber-50' },
  { key: 'approved', label: 'تأییدشده', icon: CheckCircle2, color: 'text-green-600 bg-green-50' },
  { key: 'rejected', label: 'ردشده', icon: XCircle, color: 'text-red-600 bg-red-50' },
] as const;
</script>

<template>
  <CompanyLayout>
    <div class="bg-white rounded-xl shadow p-6 mb-6">
      <div class="flex items-center justify-between">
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
                'text-red-600': companyStore.profile?.status === 'SUSPENDED' || companyStore.profile?.status === 'REJECTED',
              }"
            >
              {{ companyStore.profile ? COMPANY_STATUS_LABELS[companyStore.profile.status] : '—' }}
            </span>
          </p>
        </div>
      </div>

      <div
        v-if="companyStore.profile && companyStore.profile.status !== 'ACTIVE'"
        class="mt-4 text-sm bg-amber-50 text-amber-700 rounded-lg p-3"
      >
        تا زمانی که وضعیت شرکت «فعال» نشود، درخواستی از سوی متقاضیان دریافت نخواهید کرد.
      </div>
    </div>

    <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
      <div v-for="card in cards" :key="card.key" class="bg-white rounded-xl shadow p-4">
        <div class="flex items-center gap-2 mb-2" :class="card.color.split(' ')[0]">
          <div class="p-2 rounded-lg" :class="card.color">
            <component :is="card.icon" :size="18" />
          </div>
        </div>
        <p class="text-2xl font-bold text-gray-800">{{ companyStore.dashboardCounts[card.key] }}</p>
        <p class="text-xs text-gray-500 mt-1">{{ card.label }}</p>
      </div>
    </div>

    <RouterLink
      to="/company/applications"
      class="flex items-center gap-2 justify-center bg-white rounded-xl shadow p-4 text-primary-700 hover:bg-primary-50 transition text-sm font-medium"
    >
      <FileStack :size="18" />
      مشاهده همه درخواست‌ها ({{ companyStore.dashboardCounts.total }})
    </RouterLink>
  </CompanyLayout>
</template>
