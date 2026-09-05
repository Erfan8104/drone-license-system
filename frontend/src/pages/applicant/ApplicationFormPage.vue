<script setup lang="ts">
import ApplicationStatusBadge from '@/components/ApplicationStatusBadge.vue';
import ApplicantLayout from '@/layouts/ApplicantLayout.vue';
import * as applicationsService from '@/services/applications.service';
import * as dronesService from '@/services/drones.service';
import {
  ACTIVITY_TYPE_LABELS,
  APPLICATION_STATUS_LABELS,
  type ActivityType,
  type ApplicationStatus,
} from '@/types/application';
import type { Drone } from '@/types/drone';
import { MapPin } from 'lucide-vue-next';
import { onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();

const applicationId = route.params.id as string | undefined;
const isEdit = !!applicationId;

const drones = ref<Drone[]>([]);
const currentStatus = ref<ApplicationStatus>('DRAFT');
const loading = ref(isEdit);
const saving = ref(false);
const submitting = ref(false);
const errorMessage = ref('');
const successMessage = ref('');

const activityTypes = Object.keys(ACTIVITY_TYPE_LABELS) as ActivityType[];

const form = reactive({
  droneId: '',
  activityType: '' as ActivityType | '',
  description: '',
  flightDate: '',
  flightTimeFrom: '',
  flightTimeTo: '',
  maxAltitudeM: 100,
});

const isReadOnly = ref(false);
const approvedCompanyName = ref<string | null>(null);

onMounted(async () => {
  drones.value = await dronesService.listDrones();

  if (isEdit && applicationId) {
    try {
      const app = await applicationsService.getApplication(applicationId);
      currentStatus.value = app.status;
      isReadOnly.value = !['DRAFT', 'NEEDS_CORRECTION'].includes(app.status);
      approvedCompanyName.value = app.approvedCompany?.name ?? null;

      form.droneId = app.droneId ?? '';
      form.activityType = app.activityType ?? '';
      form.description = app.description ?? '';
      form.flightDate = app.flightDate ? app.flightDate.substring(0, 10) : '';
      form.flightTimeFrom = app.flightTimeFrom ?? '';
      form.flightTimeTo = app.flightTimeTo ?? '';
      form.maxAltitudeM = app.maxAltitudeM ?? 100;
    } catch {
      errorMessage.value = 'دریافت اطلاعات درخواست با خطا مواجه شد.';
    } finally {
      loading.value = false;
    }
  }
});

function buildPayload() {
  return {
    droneId: form.droneId || undefined,
    activityType: (form.activityType || undefined) as ActivityType | undefined,
    description: form.description || undefined,
    flightDate: form.flightDate || undefined,
    flightTimeFrom: form.flightTimeFrom || undefined,
    flightTimeTo: form.flightTimeTo || undefined,
    maxAltitudeM: form.maxAltitudeM || undefined,
  };
}

function extractError(err: any, fallback: string) {
  const details = err?.response?.data?.error?.details;
  return Array.isArray(details) && details.length
    ? details.map((d: any) => d.message).join(' | ')
    : (err?.response?.data?.error?.message ?? fallback);
}

async function handleSaveDraft() {
  errorMessage.value = '';
  successMessage.value = '';
  saving.value = true;
  try {
    if (isEdit && applicationId) {
      await applicationsService.updateApplication(applicationId, buildPayload());
      successMessage.value = 'تغییرات ذخیره شد.';
    } else {
      const created = await applicationsService.createApplication(buildPayload());
      router.push(`/applications/${created.id}`);
    }
  } catch (err: any) {
    errorMessage.value = extractError(err, 'ذخیره پیش‌نویس با خطا مواجه شد.');
  } finally {
    saving.value = false;
  }
}

async function handleSubmitApplication() {
  errorMessage.value = '';
  successMessage.value = '';

  if (!applicationId) {
    errorMessage.value = 'ابتدا درخواست را ذخیره کنید.';
    return;
  }

  submitting.value = true;
  try {
    // اطمینان از ذخیره آخرین تغییرات پیش از ارسال
    await applicationsService.updateApplication(applicationId, buildPayload());
    await applicationsService.submitApplication(applicationId);
    router.push('/applications');
  } catch (err: any) {
    errorMessage.value = extractError(err, 'ارسال درخواست با خطا مواجه شد.');
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <ApplicantLayout>
    <div class="max-w-2xl mx-auto">
      <div class="flex items-center justify-between mb-6">
        <h1 class="text-xl font-bold text-gray-800">
          {{ isEdit ? 'ویرایش درخواست' : 'درخواست مجوز جدید' }}
        </h1>
        <ApplicationStatusBadge v-if="isEdit" :status="currentStatus" />
      </div>

      <div v-if="isEdit && !loading" class="mb-4">
        <RouterLink
          :to="`/applications/${applicationId}/flight-area`"
          class="inline-flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700 bg-primary-50 rounded-lg px-3 py-2 transition"
        >
          <MapPin :size="16" />
          تعیین محدوده پرواز روی نقشه
        </RouterLink>
      </div>

      <div v-if="loading" class="text-gray-500 text-sm">در حال بارگذاری...</div>

      <div v-else class="bg-white rounded-xl shadow p-6">
        <div v-if="isReadOnly" class="mb-4 text-sm bg-blue-50 text-blue-700 rounded-lg p-3">
          این درخواست در وضعیت «{{ APPLICATION_STATUS_LABELS[currentStatus] }}» است و قابل ویرایش نیست.
        </div>

        <div
          v-if="currentStatus === 'NO_COMPANY_FOUND'"
          class="mb-4 text-sm bg-rose-50 text-rose-700 rounded-lg p-3"
        >
          برای محدوده انتخاب‌شده هیچ شرکت مجاز و فعالی پیدا نشد.
        </div>

        <div
          v-if="currentStatus === 'APPROVED' && approvedCompanyName"
          class="mb-4 text-sm bg-green-50 text-green-700 rounded-lg p-3"
        >
          این درخواست توسط شرکت «{{ approvedCompanyName }}» تأیید شده است.
        </div>

        <form @submit.prevent="handleSaveDraft" class="space-y-4">
          <div>
            <label class="block text-sm mb-1 text-gray-600">پهپاد</label>
            <select
              v-model="form.droneId"
              :disabled="isReadOnly"
              class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100"
            >
              <option value="" disabled>انتخاب کنید</option>
              <option v-for="d in drones" :key="d.id" :value="d.id">
                {{ d.model }} ({{ d.serialNumber }})
              </option>
            </select>
            <p v-if="drones.length === 0" class="text-xs text-orange-600 mt-1">
              ابتدا باید یک پهپاد ثبت کنید.
            </p>
          </div>

          <div>
            <label class="block text-sm mb-1 text-gray-600">نوع فعالیت</label>
            <select
              v-model="form.activityType"
              :disabled="isReadOnly"
              class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100"
            >
              <option value="" disabled>انتخاب کنید</option>
              <option v-for="type in activityTypes" :key="type" :value="type">
                {{ ACTIVITY_TYPE_LABELS[type] }}
              </option>
            </select>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm mb-1 text-gray-600">تاریخ پرواز</label>
              <input
                v-model="form.flightDate"
                type="date"
                :disabled="isReadOnly"
                class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100"
              />
            </div>
            <div>
              <label class="block text-sm mb-1 text-gray-600">حداکثر ارتفاع (متر)</label>
              <input
                v-model.number="form.maxAltitudeM"
                type="number"
                min="1"
                max="120"
                :disabled="isReadOnly"
                class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm mb-1 text-gray-600">ساعت شروع</label>
              <input
                v-model="form.flightTimeFrom"
                type="time"
                :disabled="isReadOnly"
                class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100"
              />
            </div>
            <div>
              <label class="block text-sm mb-1 text-gray-600">ساعت پایان</label>
              <input
                v-model="form.flightTimeTo"
                type="time"
                :disabled="isReadOnly"
                class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100"
              />
            </div>
          </div>

          <div>
            <label class="block text-sm mb-1 text-gray-600">توضیحات</label>
            <textarea
              v-model="form.description"
              rows="3"
              :disabled="isReadOnly"
              class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100"
            ></textarea>
          </div>

          <p v-if="errorMessage" class="text-sm text-red-600">{{ errorMessage }}</p>
          <p v-if="successMessage" class="text-sm text-green-600">{{ successMessage }}</p>

          <div v-if="!isReadOnly" class="flex items-center gap-3 pt-2">
            <button
              type="submit"
              :disabled="saving"
              class="bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg px-4 py-2 text-sm font-medium transition disabled:opacity-60"
            >
              {{ saving ? 'در حال ذخیره...' : 'ذخیره پیش‌نویس' }}
            </button>

            <button
              v-if="isEdit"
              type="button"
              @click="handleSubmitApplication"
              :disabled="submitting"
              class="bg-primary-600 hover:bg-primary-700 text-white rounded-lg px-4 py-2 text-sm font-medium transition disabled:opacity-60"
            >
              {{ submitting ? 'در حال ارسال...' : 'ارسال درخواست' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </ApplicantLayout>
</template>
