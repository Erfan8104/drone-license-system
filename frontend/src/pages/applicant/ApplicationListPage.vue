<script setup lang="ts">
import ApplicationStatusBadge from '@/components/ApplicationStatusBadge.vue';
import ApplicantLayout from '@/layouts/ApplicantLayout.vue';
import { useApplicationsStore } from '@/stores/applications.store';
import { ACTIVITY_TYPE_LABELS } from '@/types/application';
import { FilePlus, Trash2 } from 'lucide-vue-next';
import { onMounted } from 'vue';

const applicationsStore = useApplicationsStore();

onMounted(() => {
  applicationsStore.fetchApplications();
});

async function handleDelete(id: string) {
  if (!confirm('آیا از حذف این درخواست مطمئن هستید؟')) return;
  await applicationsStore.removeApplication(id);
}

function formatDate(value: string | null) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('fa-IR');
}
</script>

<template>
  <ApplicantLayout>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-xl font-bold text-gray-800">درخواست‌های مجوز</h1>
      <RouterLink
        to="/applications/new"
        class="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg px-4 py-2 text-sm font-medium transition"
      >
        <FilePlus :size="18" />
        درخواست جدید
      </RouterLink>
    </div>

    <div v-if="applicationsStore.loading" class="text-gray-500 text-sm">در حال بارگذاری...</div>

    <div v-else-if="applicationsStore.applications.length === 0" class="bg-white rounded-xl shadow p-10 text-center text-gray-400">
      هنوز هیچ درخواستی ثبت نکرده‌اید.
    </div>

    <div v-else class="bg-white rounded-xl shadow divide-y divide-gray-100">
      <div
        v-for="app in applicationsStore.applications"
        :key="app.id"
        class="p-4 flex items-center justify-between hover:bg-gray-50 transition"
      >
        <RouterLink :to="`/applications/${app.id}`" class="flex-1">
          <div class="flex items-center gap-3">
            <span class="font-medium text-gray-800">
              {{ app.activityType ? ACTIVITY_TYPE_LABELS[app.activityType] : 'بدون نوع فعالیت' }}
            </span>
            <ApplicationStatusBadge :status="app.status" />
          </div>
          <p class="text-sm text-gray-400 mt-1">
            پهپاد: {{ app.drone?.model ?? '—' }} · تاریخ پرواز: {{ formatDate(app.flightDate) }}
          </p>
        </RouterLink>

        <button
          v-if="app.status === 'DRAFT'"
          @click="handleDelete(app.id)"
          class="text-gray-400 hover:text-red-600 transition mr-2"
          title="حذف"
        >
          <Trash2 :size="18" />
        </button>
      </div>
    </div>
  </ApplicantLayout>
</template>
