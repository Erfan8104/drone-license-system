<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import ApplicantLayout from '@/layouts/ApplicantLayout.vue';

import ApplicationStatusBadge from '@/components/ApplicationStatusBadge.vue';
import ApplicationAlerts from '@/components/application/ApplicationAlerts.vue';
import ApplicationNavigation from '@/components/application/ApplicationNavigation.vue';
import ApplicationStepper from '@/components/application/ApplicationStepper.vue';

import ApplicantInfoStep from '@/pages/applicant/application-steps/ApplicantInfoStep.vue';
import DocumentsStep from '@/pages/applicant/application-steps/DocumentsStep.vue';
import DroneInfoStep from '@/pages/applicant/application-steps/DroneInfoStep.vue';
import FlightAreaStep from '@/pages/applicant/application-steps/FlightAreaStep.vue';
import FlightInfoStep from '@/pages/applicant/application-steps/FlightInfoStep.vue';
import ReviewStep from '@/pages/applicant/application-steps/ReviewStep.vue';

import * as applicationsService from '@/services/applications.service';
import * as dronesService from '@/services/drones.service';
import * as flightAreasService from '@/services/flightAreas.service';

import {
  ACTIVITY_TYPE_LABELS,
  APPLICATION_STATUS_LABELS,
  type ActivityType,
  type ApplicationStatus,
} from '@/types/application';

import type { Drone } from '@/types/drone';
import type { GeoJsonPolygon } from '@/types/flightArea';

import {
  useApplicationWizard,
  type ApplicationWizardForm,
} from '@/composables/useApplicationWizard';

const route = useRoute();
const router = useRouter();

const applicationId = route.params.id as string | undefined;
const isEdit = !!applicationId;

/* -------------------------------------------------------------------------- */
/* Wizard                                                                     */
/* -------------------------------------------------------------------------- */

const {
  steps,
  currentStep,
  currentStepInfo,
  form,
  errors,
  isFirstStep,
  isLastStep,
  nextStep,
  previousStep,
  goToStep,
  setError,
  validateStep,
  clearErrors,
  loadForm,
} = useApplicationWizard();

/* -------------------------------------------------------------------------- */
/* State                                                                      */
/* -------------------------------------------------------------------------- */

const drones = ref<Drone[]>([]);

const currentStatus = ref<ApplicationStatus>('DRAFT');

const loading = ref(isEdit);
const saving = ref(false);
const submitting = ref(false);

const errorMessage = ref('');
const successMessage = ref('');

const flightArea = ref<GeoJsonPolygon | null>(null);
const hasSavedFlightArea = ref(false);

const approvedCompanyName = ref<string | null>(null);

const reviewConfirmed = ref(false);

/**
 * فعلاً چون در schema فعلی Document model نداریم،
 * مدارک را به صورت local نگه می‌داریم.
 *
 * بعداً در صورت اضافه شدن API مدارک، این بخش به service متصل می‌شود.
 */
const documents = ref<
  Array<{
    id?: string;
    name: string;
    description?: string;
    fileName?: string;
    fileUrl?: string;
    required?: boolean;
    uploaded?: boolean;
  }>
>([]);

/**
 * اطلاعات متقاضی.
 *
 * در API فعلی صفحه قدیمی این اطلاعات مستقیماً استفاده نمی‌شد.
 * بنابراین فعلاً state محلی است و در صورت وجود applicant در response
 * آن را پر می‌کنیم.
 */
const applicant = reactive<{
  fullName?: string;
  nationalId?: string;
  phone?: string;
  email?: string;
  city?: string;
  postalCode?: string;
  address?: string;
}>({});

const activityTypes = Object.keys(ACTIVITY_TYPE_LABELS) as ActivityType[];

/* -------------------------------------------------------------------------- */
/* Computed                                                                   */
/* -------------------------------------------------------------------------- */

const isReadOnly = computed(() => {
  return !['DRAFT', 'NEEDS_CORRECTION'].includes(currentStatus.value);
});

const selectedDrone = computed(() => {
  return drones.value.find((drone) => drone.id === form.droneId) ?? null;
});

const currentStepTitle = computed(() => {
  return currentStepInfo.value?.title ?? '';
});

const warningMessage = computed(() => {
  if (currentStatus.value === 'NO_COMPANY_FOUND') {
    return 'برای محدوده انتخاب‌شده هیچ شرکت مجاز و فعالی پیدا نشد.';
  }

  return '';
});

const correctionMessage = computed(() => {
  if (currentStatus.value === 'NEEDS_CORRECTION') {
    return 'این درخواست نیاز به اصلاح دارد. موارد مورد نیاز را اصلاح کرده و مجدداً درخواست را ارسال کنید.';
  }

  return '';
});

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function extractError(err: any, fallback: string) {
  const details = err?.response?.data?.error?.details;

  if (Array.isArray(details) && details.length) {
    return details
      .map((detail: any) => detail.message)
      .filter(Boolean)
      .join(' | ');
  }

  return err?.response?.data?.error?.message ?? fallback;
}

function clearMessages() {
  errorMessage.value = '';
  successMessage.value = '';
}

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

function computeAreaCenter(geometry: GeoJsonPolygon): { lat: number; lng: number } {
  const points = geometry.coordinates[0].slice(0, -1);

  if (!points.length) {
    return {
      lat: 35.6892,
      lng: 51.389,
    };
  }

  const sum = points.reduce(
    (acc, [lng, lat]) => ({
      lat: acc.lat + lat,
      lng: acc.lng + lng,
    }),
    {
      lat: 0,
      lng: 0,
    },
  );

  return {
    lat: sum.lat / points.length,
    lng: sum.lng / points.length,
  };
}

/* -------------------------------------------------------------------------- */
/* Applicant                                                                  */
/* -------------------------------------------------------------------------- */

function loadApplicantFromApplication(app: any) {
  const source = app?.applicant?.profile ?? app?.applicantProfile ?? app?.applicant ?? null;

  if (!source) return;

  applicant.fullName =
    (source.fullName ?? [source.firstName, source.lastName].filter(Boolean).join(' ')) || undefined;

  applicant.nationalId = source.nationalId ?? undefined;
  applicant.phone = source.phone ?? undefined;
  applicant.email = source.email ?? undefined;
  applicant.city = source.city ?? undefined;
  applicant.postalCode = source.postalCode ?? undefined;
  applicant.address = source.address ?? undefined;
}

/* -------------------------------------------------------------------------- */
/* Flight Area                                                                */
/* -------------------------------------------------------------------------- */

async function saveFlightArea(id: string) {
  /**
   * اگر کاربر محدوده را پاک کرده باشد،
   * محدوده قبلی هم از backend حذف می‌شود.
   */
  if (!flightArea.value) {
    if (hasSavedFlightArea.value) {
      await flightAreasService.deleteFlightArea(id);
      hasSavedFlightArea.value = false;
    }

    return;
  }

  const center = computeAreaCenter(flightArea.value);

  await flightAreasService.saveFlightArea(id, {
    geometry: flightArea.value,
    centerLat: center.lat,
    centerLng: center.lng,
  });

  hasSavedFlightArea.value = true;
}

/* -------------------------------------------------------------------------- */
/* Load                                                                      */
/* -------------------------------------------------------------------------- */

async function loadApplication() {
  if (!isEdit || !applicationId) {
    loading.value = false;
    return;
  }

  try {
    const app = await applicationsService.getApplication(applicationId);

    currentStatus.value = app.status;

    approvedCompanyName.value = app.approvedCompany?.name ?? null;

    form.droneId = app.droneId ?? '';

    form.activityType = app.activityType ?? '';

    form.description = app.description ?? '';

    form.flightDate = app.flightDate ? app.flightDate.substring(0, 10) : '';

    form.flightTimeFrom = app.flightTimeFrom ?? '';

    form.flightTimeTo = app.flightTimeTo ?? '';

    form.maxAltitudeM = app.maxAltitudeM ?? 100;

    loadApplicantFromApplication(app);

    const savedFlightArea = await flightAreasService.getFlightArea(applicationId);

    flightArea.value = savedFlightArea?.geometry ?? null;

    hasSavedFlightArea.value = !!savedFlightArea;
  } catch (err: any) {
    errorMessage.value = extractError(err, 'دریافت اطلاعات درخواست با خطا مواجه شد.');
  } finally {
    loading.value = false;
  }
}

async function loadInitialData() {
  try {
    drones.value = await dronesService.listDrones();

    await loadApplication();
  } catch (err: any) {
    loading.value = false;

    errorMessage.value = extractError(err, 'دریافت اطلاعات اولیه با خطا مواجه شد.');
  }
}

onMounted(loadInitialData);

/* -------------------------------------------------------------------------- */
/* Applicant events                                                           */
/* -------------------------------------------------------------------------- */

function handleApplicantUpdate(value: typeof applicant) {
  Object.assign(applicant, value);
}

/* -------------------------------------------------------------------------- */
/* Documents                                                                  */
/* -------------------------------------------------------------------------- */

function handleDocumentUpload(document: any) {
  const index = documents.value.findIndex((item) => item.id && item.id === document.id);

  if (index >= 0) {
    documents.value[index] = {
      ...documents.value[index],
      ...document,
      uploaded: true,
    };

    return;
  }

  documents.value.push({
    ...document,
    uploaded: true,
  });
}

function handleDocumentRemove(document: any) {
  const index = documents.value.findIndex((item) => item.id === document.id);

  if (index >= 0) {
    documents.value[index].uploaded = false;
    documents.value[index].fileName = undefined;
    documents.value[index].fileUrl = undefined;
  }
}

/* -------------------------------------------------------------------------- */
/* Wizard validation                                                          */
/* -------------------------------------------------------------------------- */

function validateCurrentStep(): boolean {
  clearMessages();
  clearErrors();

  switch (currentStep.value) {
    case 1:
      return true;

    case 2: {
      /**
       * در حال حاضر Documents API نداریم،
       * بنابراین این مرحله validation اجباری ندارد.
       */
      return true;
    }

    case 3: {
      if (!form.droneId) {
        setError('droneId', 'لطفاً پهپاد مورد نظر را انتخاب کنید.');

        errorMessage.value = 'لطفاً پهپاد مورد نظر را انتخاب کنید.';

        return false;
      }

      return true;
    }

    case 4: {
      if (!flightArea.value) {
        errorMessage.value = 'برای ادامه باید محدوده پرواز را روی نقشه مشخص کنید.';

        return false;
      }

      return true;
    }

    case 5: {
      if (!form.activityType) {
        setError('activityType', 'لطفاً نوع فعالیت را انتخاب کنید.');

        errorMessage.value = 'لطفاً نوع فعالیت را انتخاب کنید.';

        return false;
      }

      if (!form.flightDate) {
        setError('flightDate', 'لطفاً تاریخ پرواز را وارد کنید.');

        errorMessage.value = 'لطفاً تاریخ پرواز را وارد کنید.';

        return false;
      }

      if (!form.flightTimeFrom) {
        setError('flightTimeFrom', 'لطفاً زمان شروع پرواز را وارد کنید.');

        errorMessage.value = 'لطفاً زمان شروع پرواز را وارد کنید.';

        return false;
      }

      if (!form.flightTimeTo) {
        setError('flightTimeTo', 'لطفاً زمان پایان پرواز را وارد کنید.');

        errorMessage.value = 'لطفاً زمان پایان پرواز را وارد کنید.';

        return false;
      }

      if (form.flightTimeFrom >= form.flightTimeTo) {
        setError('flightTimeTo', 'زمان پایان باید بعد از زمان شروع باشد.');

        errorMessage.value = 'زمان پایان باید بعد از زمان شروع باشد.';

        return false;
      }

      if (!form.maxAltitudeM || form.maxAltitudeM <= 0) {
        setError('maxAltitudeM', 'حداکثر ارتفاع باید بیشتر از صفر باشد.');

        errorMessage.value = 'حداکثر ارتفاع را به صورت صحیح وارد کنید.';

        return false;
      }

      return true;
    }

    case 6: {
      if (!isReadOnly.value && !reviewConfirmed.value) {
        errorMessage.value = 'لطفاً اطلاعات درخواست را بررسی و تأیید کنید.';

        return false;
      }

      return true;
    }

    default:
      return true;
  }
}

/* -------------------------------------------------------------------------- */
/* Navigation                                                                 */
/* -------------------------------------------------------------------------- */

function handleNext() {
  if (isReadOnly.value) {
    nextStep();
    return;
  }

  const success = nextStep({
    flightArea: flightArea.value,
    confirmed: reviewConfirmed.value,
  });

  if (!success) {
    errorMessage.value =
      errors[Object.keys(errors)[0]] ??
      (currentStep.value === 4
        ? 'برای ادامه باید محدوده پرواز را مشخص کنید.'
        : 'لطفاً اطلاعات این مرحله را کامل کنید.');
  }
}
function handlePrevious() {
  previousStep();
}

function handleStepChange(step: number) {
  if (step === currentStep.value) {
    return;
  }

  const success = goToStep(step, {
    flightArea: flightArea.value,
    confirmed: reviewConfirmed.value,
  });

  if (!success && step > currentStep.value) {
    errorMessage.value =
      errors[Object.keys(errors)[0]] ??
      (currentStep.value === 4
        ? 'برای ادامه باید محدوده پرواز را مشخص کنید.'
        : 'لطفاً اطلاعات این مرحله را کامل کنید.');
  } else if (success) {
    errorMessage.value = '';
  }
}

/* -------------------------------------------------------------------------- */
/* Save Draft                                                                 */
/* -------------------------------------------------------------------------- */

async function handleSaveDraft() {
  if (isReadOnly.value) return;

  clearMessages();

  saving.value = true;

  try {
    if (isEdit && applicationId) {
      await applicationsService.updateApplication(applicationId, buildPayload());

      await saveFlightArea(applicationId);

      successMessage.value = 'تغییرات با موفقیت ذخیره شد.';

      return;
    }

    const created = await applicationsService.createApplication(buildPayload());

    await saveFlightArea(created.id);

    router.push(`/applications/${created.id}`);
  } catch (err: any) {
    errorMessage.value = extractError(err, 'ذخیره پیش‌نویس با خطا مواجه شد.');
  } finally {
    saving.value = false;
  }
}

/* -------------------------------------------------------------------------- */
/* Submit                                                                     */
/* -------------------------------------------------------------------------- */
async function handleSubmitApplication() {
  if (isReadOnly.value) return;

  clearMessages();

  if (!isLastStep.value) {
    return;
  }

  const validation = validateStep(6, {
    flightArea: flightArea.value,
    confirmed: reviewConfirmed.value,
  });

  if (!validation.valid) {
    errorMessage.value = validation.message;
    return;
  }

  if (!applicationId) {
    errorMessage.value = 'ابتدا درخواست را به عنوان پیش‌نویس ذخیره کنید.';

    return;
  }

  submitting.value = true;

  try {
    await applicationsService.updateApplication(applicationId, buildPayload());

    await saveFlightArea(applicationId);

    await applicationsService.submitApplication(applicationId);

    router.push('/applications');
  } catch (err: any) {
    errorMessage.value = extractError(err, 'ارسال درخواست با خطا مواجه شد.');
  } finally {
    submitting.value = false;
  }
}

/* -------------------------------------------------------------------------- */
/* Alerts                                                                     */
/* -------------------------------------------------------------------------- */

function dismissAlert(type: string) {
  if (type === 'error') {
    errorMessage.value = '';
  }

  if (type === 'success') {
    successMessage.value = '';
  }
}

/* -------------------------------------------------------------------------- */
/* Review                                                                     */
/* -------------------------------------------------------------------------- */

const reviewFlight = computed(() => ({
  activityType: form.activityType,
  flightDate: form.flightDate,
  flightTimeFrom: form.flightTimeFrom,
  flightTimeTo: form.flightTimeTo,
  maxAltitudeM: form.maxAltitudeM,
  description: form.description,
}));

const reviewDrone = computed(() => {
  if (!selectedDrone.value) return null;

  return {
    model: selectedDrone.value.model,
    manufacturer: selectedDrone.value.manufacturer,
    serialNumber: selectedDrone.value.serialNumber,
    weightKg: selectedDrone.value.weightKg,
    maxAltitudeM: selectedDrone.value.maxAltitudeM,
    verificationStatus: selectedDrone.value.verificationStatus,
  };
});
</script>

<template>
  <ApplicantLayout>
    <div class="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8" dir="rtl">
      <!-- ---------------------------------------------------------------- -->
      <!-- Page Header                                                      -->
      <!-- ---------------------------------------------------------------- -->

      <div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 class="text-xl font-bold text-gray-800">
            {{ isEdit ? 'ویرایش درخواست' : 'درخواست مجوز جدید' }}
          </h1>

          <p class="mt-1 text-sm text-gray-500">
            {{ currentStepTitle }}
          </p>
        </div>

        <ApplicationStatusBadge v-if="isEdit" :status="currentStatus" />
      </div>

      <!-- ---------------------------------------------------------------- -->
      <!-- Loading                                                          -->
      <!-- ---------------------------------------------------------------- -->

      <div
        v-if="loading"
        class="rounded-xl border border-gray-100 bg-white p-8 text-center shadow-sm"
      >
        <div
          class="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-primary-600"
        ></div>

        <p class="mt-3 text-sm text-gray-500">در حال بارگذاری اطلاعات درخواست...</p>
      </div>

      <template v-else>
        <!-- -------------------------------------------------------------- -->
        <!-- Status / Alerts                                                -->
        <!-- -------------------------------------------------------------- -->

        <ApplicationAlerts
          :error="errorMessage"
          :success="successMessage"
          :warning="warningMessage"
          :correction-message="correctionMessage"
          @dismiss="dismissAlert"
        />

        <!-- -------------------------------------------------------------- -->
        <!-- Readonly status                                                -->
        <!-- -------------------------------------------------------------- -->

        <div
          v-if="isReadOnly"
          class="mb-5 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-700"
        >
          این درخواست در وضعیت
          <strong> «{{ APPLICATION_STATUS_LABELS[currentStatus] }}» </strong>
          است و قابل ویرایش نیست.
        </div>

        <!-- -------------------------------------------------------------- -->
        <!-- Approved company                                               -->
        <!-- -------------------------------------------------------------- -->

        <div
          v-if="currentStatus === 'APPROVED' && approvedCompanyName"
          class="mb-5 rounded-xl border border-green-100 bg-green-50 p-4 text-sm text-green-700"
        >
          این درخواست توسط شرکت
          <strong>«{{ approvedCompanyName }}»</strong>
          تأیید شده است.
        </div>

        <!-- -------------------------------------------------------------- -->
        <!-- Main Wizard Card                                               -->
        <!-- -------------------------------------------------------------- -->

        <div class="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <!-- ------------------------------------------------------------ -->
          <!-- Stepper                                                      -->
          <!-- ------------------------------------------------------------ -->

          <div class="border-b border-gray-100 px-5 py-6 sm:px-8">
            <ApplicationStepper
              :steps="steps"
              :current-step="currentStep"
              @change="handleStepChange"
            />
          </div>

          <!-- ------------------------------------------------------------ -->
          <!-- Step Content                                                 -->
          <!-- ------------------------------------------------------------ -->

          <div class="px-5 py-7 sm:px-8 sm:py-8">
            <!-- ========================================================== -->
            <!-- Step 1 - Applicant                                         -->
            <!-- ========================================================== -->

            <ApplicantInfoStep
              v-if="currentStep === 1"
              :applicant="applicant"
              :read-only="isReadOnly"
              @update:applicant="handleApplicantUpdate"
            />

            <!-- ========================================================== -->
            <!-- Step 2 - Documents                                         -->
            <!-- ========================================================== -->

            <DocumentsStep
              v-else-if="currentStep === 2"
              :documents="documents"
              :read-only="isReadOnly"
              @upload="handleDocumentUpload"
              @remove="handleDocumentRemove"
            />

            <!-- ========================================================== -->
            <!-- Step 3 - Drone                                              -->
            <!-- ========================================================== -->

            <DroneInfoStep
              v-else-if="currentStep === 3"
              v-model="form.droneId"
              :drones="drones"
              :read-only="isReadOnly"
            />

            <!-- ========================================================== -->
            <!-- Step 4 - Flight Area                                        -->
            <!-- ========================================================== -->

            <FlightAreaStep
              v-else-if="currentStep === 4"
              v-model="flightArea"
              :has-saved-area="hasSavedFlightArea"
              :read-only="isReadOnly"
            />

            <!-- ========================================================== -->
            <!-- Step 5 - Flight Info                                        -->
            <!-- ========================================================== -->

            <FlightInfoStep
              v-else-if="currentStep === 5"
              :activity-type="form.activityType"
              :flight-date="form.flightDate"
              :flight-time-from="form.flightTimeFrom"
              :flight-time-to="form.flightTimeTo"
              :max-altitude-m="form.maxAltitudeM"
              :description="form.description"
              :errors="errors"
              :read-only="isReadOnly"
              @update:activity-type="form.activityType = $event"
              @update:flight-date="form.flightDate = $event"
              @update:flight-time-from="form.flightTimeFrom = $event"
              @update:flight-time-to="form.flightTimeTo = $event"
              @update:max-altitude-m="form.maxAltitudeM = $event"
              @update:description="form.description = $event"
            />

            <!-- ========================================================== -->
            <!-- Step 6 - Review                                             -->
            <!-- ========================================================== -->

            <ReviewStep
              v-else-if="currentStep === 6"
              :applicant="applicant"
              :drone="reviewDrone"
              :flight="reviewFlight"
              :has-flight-area="!!flightArea"
              :documents="documents"
              :read-only="isReadOnly"
              :confirmed="reviewConfirmed"
              @update:confirmed="reviewConfirmed = $event"
              @edit="handleStepChange"
            />
          </div>

          <!-- ------------------------------------------------------------ -->
          <!-- Navigation                                                   -->
          <!-- ------------------------------------------------------------ -->

          <div class="border-t border-gray-100 bg-gray-50/70 px-5 py-5 sm:px-8">
            <ApplicationNavigation
              :current-step="currentStep"
              :total-steps="steps.length"
              :can-continue="isReadOnly || !isLastStep"
              :can-submit="!isReadOnly && isLastStep && reviewConfirmed"
              :loading="saving"
              :submitting="submitting"
              :read-only="isReadOnly"
              @previous="handlePrevious"
              @next="handleNext"
              @submit="handleSubmitApplication"
              @save="handleSaveDraft"
            />
          </div>
        </div>
      </template>
    </div>
  </ApplicantLayout>
</template>
