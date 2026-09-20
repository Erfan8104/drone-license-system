<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import ApplicantLayout from '@/layouts/ApplicantLayout.vue';

import ApplicationStatusBadge from '@/components/ApplicationStatusBadge.vue';
import ApplicationAlerts from '@/components/application/ApplicationAlerts.vue';
import ApplicationNavigation from '@/components/application/ApplicationNavigation.vue';
import ApplicationStepper from '@/components/application/ApplicationStepper.vue';

import ApplicantInfoStep from '@/pages/applicant/application-steps/ApplicantInfoStep.vue';
import DocumentsStep, {
  type ApplicationDocument,
} from '@/pages/applicant/application-steps/DocumentsStep.vue';
import DroneInfoStep from '@/pages/applicant/application-steps/DroneInfoStep.vue';
import TeammatesStep from '@/pages/applicant/application-steps/TeammatesStep.vue';
import FlightAreaStep from '@/pages/applicant/application-steps/FlightAreaStep.vue';
import FlightInfoStep from '@/pages/applicant/application-steps/FlightInfoStep.vue';
import ReviewStep from '@/pages/applicant/application-steps/ReviewStep.vue';

import * as applicationsService from '@/services/applications.service';
import * as dronesService from '@/services/drones.service';
import * as friendsService from '@/services/friends.service';
import * as flightAreasService from '@/services/flightAreas.service';
import * as usersService from '@/services/users.service';

import {
  ACTIVITY_TYPE_LABELS,
  APPLICATION_STATUS_LABELS,
  type ActivityType,
  type ApplicationStatus,
} from '@/types/application';

import type { Drone } from '@/types/drone';
import type { Friend } from '@/types/friend';
import type { GeoJsonPolygon } from '@/types/flightArea';

import {
  useApplicationWizard,
  type ApplicationWizardForm,
} from '@/composables/useApplicationWizard';

const route = useRoute();
const router = useRouter();

const routeApplicationId = route.params.id as string | undefined;
const isEdit = !!routeApplicationId;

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
const friends = ref<Friend[]>([]);

const currentStatus = ref<ApplicationStatus>('DRAFT');

const loading = ref(isEdit);
const submitting = ref(false);

const errorMessage = ref('');
const successMessage = ref('');

const flightArea = ref<GeoJsonPolygon | null>(null);
const hasSavedFlightArea = ref(false);

const approvedCompanyName = ref<string | null>(null);

const reviewConfirmed = ref(false);

/**
 * شناسه واقعی درخواست.
 *
 * در حالت ویرایش، همون مقداری است که از route گرفته می‌شود.
 * در حالت ایجاد جدید، تا زمانی که کاربر روی «ارسال درخواست» کلیک نکرده
 * این مقدار undefined است و به محض ساخته‌شدن پیش‌نویس در پس‌زمینه
 * (هنگام submit)، مقداردهی می‌شود.
 */
const activeApplicationId = ref<string | undefined>(routeApplicationId);

/**
 * فعلاً چون در schema فعلی Document model نداریم،
 * مدارک را به صورت local نگه می‌داریم.
 *
 * بعداً در صورت اضافه شدن API مدارک، این بخش به service متصل می‌شود.
 */
const documents = ref<ApplicationDocument[]>([
  {
    id: 'national-card',
    name: 'تصویر کارت ملی',
    description: 'تصویر پشت و رو کارت ملی هوشمند',
    required: true,
    uploaded: false,
  },
  {
    id: 'activity-license',
    name: 'گواهینامه خلبان',
    description: 'مدرک مرتبط با فعالیت پروازی',
    required: true,
    uploaded: false,
  },
  {
    id: 'permit-document',
    name: 'تصویر درخواست مجوز یا قرارداد',
    description: 'تصویر درخواست مجوز یا قرارداد مرتبط با عملیات پروازی',
    required: true,
    uploaded: false,
  },
]);
/**
 * اطلاعات متقاضی.
 *
 * این اطلاعات همیشه از پروفایل کاربر (usersService.getMyProfile) خوانده
 * می‌شود، چون هیچ‌گاه به‌عنوان بخشی از خود درخواست به بک‌اند ارسال یا
 * از آنجا ذخیره نمی‌شود (به buildPayload دقت کنید).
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
  const permitDocument = documents.value.find((document) => document.id === 'permit-document');
  const nationalCardDocument = documents.value.find((document) => document.id === 'national-card');
  const activityLicenseDocument = documents.value.find(
    (document) => document.id === 'activity-license',
  );

  return {
    droneId: form.droneId || undefined,

    activityType: (form.activityType || undefined) as ActivityType | undefined,

    description: form.description || undefined,

    flightDate: form.flightDate || undefined,

    flightTimeFrom: form.flightTimeFrom || undefined,

    flightTimeTo: form.flightTimeTo || undefined,

    maxAltitudeM: form.maxAltitudeM || undefined,

    flightProvince: form.flightProvince.trim() || undefined,
    flightCity: form.flightCity.trim() || undefined,

    teamMemberIds: form.teamMemberIds.length ? form.teamMemberIds : undefined,
    permitDocument: permitDocument?.file,
    permitOrganizationName: permitDocument?.organizationName?.trim() || undefined,
    nationalCardDocument: nationalCardDocument?.file,
    activityLicenseDocument: activityLicenseDocument?.file,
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

/**
 * اطلاعات متقاضی را از پروفایل کاربر (اطلاعات ثبت‌نام + اطلاعات محل سکونت)
 * می‌خواند و در فرم پر می‌کند.
 */
async function loadApplicantFromProfile() {
  try {
    const data = await usersService.getMyProfile();

    applicant.fullName = data.fullName ?? undefined;
    applicant.phone = data.phone ?? undefined;
    applicant.email = data.email ?? undefined;

    applicant.nationalId = data.profile?.nationalId ?? undefined;
    applicant.city = data.profile?.city ?? undefined;
    applicant.postalCode = data.profile?.postalCode ?? undefined;
    applicant.address = data.profile?.address ?? undefined;
  } catch {
    // در صورت بروز خطا، فرم متقاضی خالی باقی می‌ماند؛
    // این خطا مانع ادامه کار کاربر در بقیه مراحل نمی‌شود.
  }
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
  if (!isEdit || !routeApplicationId) {
    loading.value = false;
    return;
  }

  try {
    const app = await applicationsService.getApplication(routeApplicationId);

    currentStatus.value = app.status;

    approvedCompanyName.value = app.approvedCompany?.name ?? null;

    form.droneId = app.droneId ?? '';

    form.activityType = app.activityType ?? '';

    form.description = app.description ?? '';

    form.flightDate = app.flightDate ? app.flightDate.substring(0, 10) : '';

    form.flightTimeFrom = app.flightTimeFrom ?? '';

    form.flightTimeTo = app.flightTimeTo ?? '';

    form.maxAltitudeM = app.maxAltitudeM ?? 100;

    form.flightProvince = (app as any).flightProvince ?? '';
    form.flightCity = (app as any).flightCity ?? '';

    // TODO: بعد از افزودن فیلد teamMembers به types/application.ts، کست «as any» را حذف کن.
    form.teamMemberIds = ((app as any).teamMembers ?? []).map((member: any) => member.friendId);

    const permitDocument = documents.value.find((document) => document.id === 'permit-document');
    if (permitDocument) {
      permitDocument.uploaded = !!(app as any).permitDocumentUrl;
      permitDocument.fileUrl = (app as any).permitDocumentUrl ?? undefined;
      permitDocument.organizationName = (app as any).permitOrganizationName ?? '';
    }

    const savedDocuments = [
      { id: 'national-card', url: (app as any).nationalCardDocumentUrl },
      { id: 'activity-license', url: (app as any).activityLicenseDocumentUrl },
    ];
    savedDocuments.forEach(({ id, url }) => {
      const document = documents.value.find((item) => item.id === id);
      if (document) {
        document.uploaded = !!url;
        document.fileUrl = url ?? undefined;
      }
    });

    const savedFlightArea = await flightAreasService.getFlightArea(routeApplicationId);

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
    const [droneList, friendList] = await Promise.all([
      dronesService.listDrones(),
      friendsService.listFriends(),
      loadApplicantFromProfile(),
    ]);

    drones.value = droneList;
    friends.value = friendList;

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
    documents.value[index].file = undefined;
    if (documents.value[index].id === 'permit-document') {
      documents.value[index].organizationName = '';
    }
  }
}

function handleDocumentOrganizationUpdate(document: any, value: string) {
  const item = documents.value.find((entry) => entry.id === document.id);
  if (item) item.organizationName = value;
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
      const hasMissingRequired = documents.value.some(
        (document) => document.required !== false && !document.uploaded,
      );

      if (hasMissingRequired) {
        errorMessage.value = 'برای ادامه باید تمام مدارک الزامی را بارگذاری کنید.';

        return false;
      }

      const permitDocument = documents.value.find((document) => document.id === 'permit-document');
      if (!permitDocument?.organizationName?.trim()) {
        errorMessage.value = 'لطفاً نام ارگان مرتبط با مجوز را وارد کنید.';
        return false;
      }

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
      // هم‌تیمی‌ها اختیاری هستند؛ هیچ اعتبارسنجی الزامی‌ای ندارند.
      return true;
    }

    case 5: {
      if (!flightArea.value) {
        errorMessage.value = 'برای ادامه باید محدوده پرواز را روی نقشه مشخص کنید.';

        return false;
      }

      return true;
    }

    case 6: {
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

    case 7: {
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
    documents: documents.value,
  });

  if (!success) {
    errorMessage.value =
      errors[Object.keys(errors)[0]] ??
      (currentStep.value === 5
        ? 'برای ادامه باید محدوده پرواز را مشخص کنید.'
        : currentStep.value === 2
          ? 'برای ادامه باید تمام مدارک الزامی را بارگذاری کنید.'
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
    documents: documents.value,
  });

  if (!success && step > currentStep.value) {
    errorMessage.value =
      errors[Object.keys(errors)[0]] ??
      (currentStep.value === 5
        ? 'برای ادامه باید محدوده پرواز را مشخص کنید.'
        : currentStep.value === 2
          ? 'برای ادامه باید تمام مدارک الزامی را بارگذاری کنید.'
          : 'لطفاً اطلاعات این مرحله را کامل کنید.');
  } else if (success) {
    errorMessage.value = '';
  }
}

/* -------------------------------------------------------------------------- */
/* Submit (شامل ساخت/به‌روزرسانی خودکار پیش‌نویس)                              */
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
    documents: documents.value,
  });

  if (!validation.valid) {
    errorMessage.value = validation.message;
    return;
  }

  submitting.value = true;

  try {
    // 1. ایجاد یک درخواست جدید
    const created = await applicationsService.createApplication(buildPayload());

    const id = created.id;

    // 2. ذخیره محدوده پرواز
    await saveFlightArea(id);

    // 3. ارسال نهایی درخواست
    await applicationsService.submitApplication(id);

    // 4. بازگشت به لیست درخواست‌ها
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
  flightProvince: form.flightProvince,
  flightCity: form.flightCity,
}));

const reviewTeamMembers = computed(() =>
  friends.value.filter((friend) => form.teamMemberIds.includes(friend.id)),
);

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
              @update-organization="handleDocumentOrganizationUpdate"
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
            <!-- Step 4 - Teammates                                          -->
            <!-- ========================================================== -->

            <TeammatesStep
              v-else-if="currentStep === 4"
              v-model="form.teamMemberIds"
              :friends="friends"
              :read-only="isReadOnly"
            />

            <!-- ========================================================== -->
            <!-- Step 5 - Flight Area                                        -->
            <!-- ========================================================== -->

            <FlightAreaStep
              v-else-if="currentStep === 5"
              v-model="flightArea"
              v-model:flight-province="form.flightProvince"
              v-model:flight-city="form.flightCity"
              :has-saved-area="hasSavedFlightArea"
              :read-only="isReadOnly"
            />

            <!-- ========================================================== -->
            <!-- Step 6 - Flight Info                                        -->
            <!-- ========================================================== -->

            <FlightInfoStep
              v-else-if="currentStep === 6"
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
            <!-- Step 7 - Review                                             -->
            <!-- ========================================================== -->

            <ReviewStep
              v-else-if="currentStep === 7"
              :applicant="applicant"
              :drone="reviewDrone"
              :team-members="reviewTeamMembers"
              :flight="reviewFlight"
              :flight-province="form.flightProvince"
              :flight-city="form.flightCity"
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
              :submitting="submitting"
              :read-only="isReadOnly"
              @previous="handlePrevious"
              @next="handleNext"
              @submit="handleSubmitApplication"
            />
          </div>
        </div>
      </template>
    </div>
  </ApplicantLayout>
</template>
