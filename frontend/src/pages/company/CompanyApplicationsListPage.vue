<script setup lang="ts">
import CompanyLayout from '@/layouts/CompanyLayout.vue';
import { useCompanyStore } from '@/stores/company.store';
import { ACTIVITY_TYPE_LABELS } from '@/types/application';
import { DISPATCH_STATUS_LABELS, type DispatchStatus } from '@/types/company';
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';

const companyStore = useCompanyStore();
const router = useRouter();

onMounted(() => {
  companyStore.fetchApplications();
});

const badgeClass: Record<DispatchStatus, string> = {
  PENDING: 'bg-blue-100 text-blue-700',
  VIEWED: 'bg-amber-100 text-amber-700',
  APPROVED: 'bg-green-100 text-green-700',
  REJECTED: 'bg-red-100 text-red-700',
  CLOSED: 'bg-gray-100 text-gray-500',
};

function formatDate(value: string | null): string {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('fa-IR');
}
</script>

<template>
  <CompanyLayout>
    <h1 class="text-xl font-bold text-gray-800 mb-6">درخواست‌های ارسال‌شده به شرکت</h1>

    <div v-if="companyStore.loading" class="text-gray-500 text-sm">در حال بارگذاری...</div>

    <div
      v-else-if="companyStore.applications.length === 0"
      class="bg-white rounded-xl shadow p-8 text-center text-gray-400 text-sm"
    >
      هنوز هیچ درخواستی برای شرکت شما ارسال نشده است.
    </div>

    <div v-else class="bg-white rounded-xl shadow overflow-x-auto">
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
            class="border-t border-gray-100"
          >
            <td class="px-4 py-3 text-gray-500 font-mono text-xs">
              {{ dispatch.applicationId.slice(0, 8) }}
            </td>
            <td class="px-4 py-3">{{ dispatch.application.applicant.fullName }}</td>
            <td class="px-4 py-3">
              {{ dispatch.application.activityType ? ACTIVITY_TYPE_LABELS[dispatch.application.activityType] : '—' }}
            </td>
            <td class="px-4 py-3">{{ formatDate(dispatch.application.flightDate) }}</td>
            <td class="px-4 py-3">
              <span class="text-xs px-2 py-1 rounded-full" :class="badgeClass[dispatch.status]">
                {{ DISPATCH_STATUS_LABELS[dispatch.status] }}
              </span>
            </td>
            <td class="px-4 py-3 text-gray-500">{{ formatDate(dispatch.assignedAt) }}</td>
            <td class="px-4 py-3">
              <button
                @click="router.push(`/company/applications/${dispatch.applicationId}`)"
                class="text-primary-600 hover:text-primary-700 text-xs font-medium"
              >
                مشاهده
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </CompanyLayout>
</template>
