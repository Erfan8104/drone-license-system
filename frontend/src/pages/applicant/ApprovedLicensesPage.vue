<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { Download, FileCheck } from 'lucide-vue-next';

import ApplicantLayout from '@/layouts/ApplicantLayout.vue';
import * as applicationsService from '@/services/applications.service';
import { useApplicationsStore } from '@/stores/applications.store';
import { ACTIVITY_TYPE_LABELS } from '@/types/application';
import { downloadLicensePdf } from '@/utils/licensePdf';

const applicationsStore = useApplicationsStore();
const exportingApplicationId = ref<string | null>(null);

const approvedApplications = () =>
  applicationsStore.applications.filter((application) => application.status === 'APPROVED');

onMounted(() => {
  applicationsStore.fetchApplications();
});

function formatDate(value: string | null) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('fa-IR');
}

async function handleExportPdf(id: string) {
  if (exportingApplicationId.value) return;

  exportingApplicationId.value = id;
  try {
    const application = await applicationsService.getApplication(id);
    if (application.status !== 'APPROVED') {
      alert('این درخواست هنوز تایید نشده است.');
      return;
    }

    await downloadLicensePdf(application);
  } catch {
    alert('دریافت فایل PDF با خطا مواجه شد. لطفاً دوباره تلاش کنید.');
  } finally {
    exportingApplicationId.value = null;
  }
}
</script>

<template>
  <ApplicantLayout>
    <div class="mb-6 flex items-center gap-3">
      <div
        class="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700"
      >
        <FileCheck :size="22" />
      </div>

      <div>
        <h1 class="text-xl font-bold text-gray-800">مجوزهای تاییدشده</h1>
        <p class="mt-1 text-sm text-gray-500">نسخه PDF مجوزهای تاییدشده خود را دریافت کنید.</p>
      </div>
    </div>

    <div v-if="applicationsStore.loading" class="text-sm text-gray-500">در حال بارگذاری...</div>

    <div
      v-else-if="approvedApplications().length === 0"
      class="rounded-xl bg-white p-10 text-center text-gray-400 shadow"
    >
      هنوز مجوز تاییدشده‌ای برای شما ثبت نشده است.
    </div>

    <div v-else class="divide-y divide-gray-100 rounded-xl bg-white shadow">
      <div
        v-for="application in approvedApplications()"
        :key="application.id"
        class="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h2 class="font-semibold text-gray-800">
            {{
              application.activityType
                ? ACTIVITY_TYPE_LABELS[application.activityType]
                : 'مجوز پرواز پهپاد'
            }}
          </h2>
          <p class="mt-1 text-sm text-gray-500">
            پهپاد: {{ application.drone?.model ?? '—' }} · تاریخ پرواز:
            {{ formatDate(application.flightDate) }}
          </p>
          <p v-if="application.approvedCompany" class="mt-1 text-xs text-emerald-700">
            تاییدشده توسط {{ application.approvedCompany.name }}
          </p>
        </div>

        <button
          type="button"
          :disabled="exportingApplicationId === application.id"
          class="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          @click="handleExportPdf(application.id)"
        >
          <Download :size="17" />
          {{
            exportingApplicationId === application.id ? 'در حال آماده‌سازی...' : 'دریافت PDF مجوز'
          }}
        </button>
      </div>
    </div>
  </ApplicantLayout>
</template>
