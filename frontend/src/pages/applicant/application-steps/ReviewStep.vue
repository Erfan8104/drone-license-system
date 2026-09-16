<script setup lang="ts">
import { computed } from 'vue';

import ApplicationStepHeader from '@/components/application/ApplicationStepHeader.vue';

import { ACTIVITY_TYPE_LABELS, type ActivityType } from '@/types/application';

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

interface ApplicantInfo {
  fullName?: string;
  nationalId?: string;
  phone?: string;
  email?: string;
  city?: string;
  postalCode?: string;
  address?: string;
}

interface DroneInfo {
  model?: string;
  manufacturer?: string;
  serialNumber?: string;
  weightKg?: number;
  maxAltitudeM?: number;
  verificationStatus?: string;
}

interface TeammateInfo {
  id?: string;
  firstName: string;
  lastName: string;
  phone?: string;
  nationalId?: string;
}

interface FlightInfo {
  activityType?: ActivityType | string;
  flightDate?: string;
  flightTimeFrom?: string;
  flightTimeTo?: string;
  maxAltitudeM?: number;
  description?: string;
  flightProvince?: string;
  flightCity?: string;
}

interface ApplicationDocument {
  id?: string;
  name: string;
  description?: string;
  fileName?: string;
  required?: boolean;
  uploaded?: boolean;
}

/* -------------------------------------------------------------------------- */
/* Props                                                                      */
/* -------------------------------------------------------------------------- */

const props = withDefaults(
  defineProps<{
    applicant?: ApplicantInfo | null;
    drone?: DroneInfo | null;
    teamMembers?: TeammateInfo[];
    flight?: FlightInfo | null;
    flightProvince?: string;
    flightCity?: string;
    hasFlightArea?: boolean;
    documents?: ApplicationDocument[];
    readOnly?: boolean;
    confirmed?: boolean;
  }>(),
  {
    applicant: null,
    drone: null,
    teamMembers: () => [],
    flight: null,
    flightProvince: '',
    flightCity: '',
    hasFlightArea: false,
    documents: () => [],
    readOnly: false,
    confirmed: false,
  },
);

/* -------------------------------------------------------------------------- */
/* Emits                                                                      */
/* -------------------------------------------------------------------------- */

const emit = defineEmits<{
  (e: 'update:confirmed', value: boolean): void;
  (e: 'edit', step: number): void;
}>();

/* -------------------------------------------------------------------------- */
/* Computed                                                                   */
/* -------------------------------------------------------------------------- */

const activityLabel = computed(() => {
  const activityType = props.flight?.activityType;

  if (!activityType) {
    return 'انتخاب نشده';
  }

  return ACTIVITY_TYPE_LABELS[activityType as ActivityType] ?? activityType;
});

const verificationLabel = computed(() => {
  switch (props.drone?.verificationStatus) {
    case 'VERIFIED':
      return 'تأیید شده';

    case 'PENDING':
      return 'در انتظار بررسی';

    case 'REJECTED':
      return 'رد شده';

    default:
      return 'نامشخص';
  }
});

const uploadedDocumentsCount = computed(() => {
  return props.documents.filter((document) => document.uploaded).length;
});

const requiredDocumentsCount = computed(() => {
  return props.documents.filter((document) => document.required).length;
});

const requiredUploadedDocumentsCount = computed(() => {
  return props.documents.filter((document) => document.required && document.uploaded).length;
});

const hasMissingRequiredDocuments = computed(() => {
  return requiredDocumentsCount.value > requiredUploadedDocumentsCount.value;
});

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function displayValue(value: unknown, fallback = 'ثبت نشده'): string {
  if (value === null || value === undefined || value === '') {
    return fallback;
  }

  return String(value);
}

function emitEdit(step: number) {
  if (props.readOnly) return;

  emit('edit', step);
}

function updateConfirmation(event: Event) {
  emit('update:confirmed', (event.target as HTMLInputElement).checked);
}
</script>

<template>
  <div dir="rtl">
    <ApplicationStepHeader
      :step="7"
      title="بررسی و ارسال درخواست"
      description="اطلاعات واردشده را بررسی کنید. در صورت صحت اطلاعات، درخواست را تأیید و ارسال کنید."
    />

    <!-- ================================================================== -->
    <!-- Intro                                                              -->
    <!-- ================================================================== -->

    <div class="mb-6 rounded-xl border border-primary-100 bg-primary-50 p-4">
      <div class="flex items-start gap-3">
        <div
          class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-100 text-primary-700"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            class="h-5 w-5"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4" />

            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>

        <div>
          <h3 class="text-sm font-semibold text-primary-800">بررسی نهایی</h3>

          <p class="mt-1 text-xs leading-6 text-primary-700">
            لطفاً تمام اطلاعات زیر را با دقت بررسی کنید. در صورت نیاز می‌توانید با انتخاب «ویرایش»
            به مرحله مربوطه برگردید.
          </p>
        </div>
      </div>
    </div>

    <!-- ================================================================== -->
    <!-- Applicant                                                          -->
    <!-- ================================================================== -->

    <section class="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div class="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-4 py-3">
        <div class="flex items-center gap-3">
          <div
            class="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-sm font-bold text-gray-600 shadow-sm"
          >
            ۱
          </div>

          <h3 class="text-sm font-semibold text-gray-800">اطلاعات متقاضی</h3>
        </div>

        <button
          v-if="!readOnly"
          type="button"
          @click="emitEdit(1)"
          class="text-xs font-medium text-primary-600 transition hover:text-primary-700"
        >
          ویرایش
        </button>
      </div>

      <div class="grid grid-cols-1 gap-x-6 gap-y-4 p-4 sm:grid-cols-2">
        <div>
          <p class="text-xs text-gray-400">نام و نام خانوادگی</p>

          <p class="mt-1 text-sm font-medium text-gray-700">
            {{ displayValue(applicant?.fullName) }}
          </p>
        </div>

        <div>
          <p class="text-xs text-gray-400">کد ملی</p>

          <p class="mt-1 text-sm font-medium text-gray-700">
            {{ displayValue(applicant?.nationalId) }}
          </p>
        </div>

        <div>
          <p class="text-xs text-gray-400">شماره تماس</p>

          <p class="mt-1 text-sm font-medium text-gray-700">
            {{ displayValue(applicant?.phone) }}
          </p>
        </div>

        <div>
          <p class="text-xs text-gray-400">ایمیل</p>

          <p class="mt-1 break-all text-sm font-medium text-gray-700">
            {{ displayValue(applicant?.email) }}
          </p>
        </div>

        <div>
          <p class="text-xs text-gray-400">شهر</p>

          <p class="mt-1 text-sm font-medium text-gray-700">
            {{ displayValue(applicant?.city) }}
          </p>
        </div>

        <div>
          <p class="text-xs text-gray-400">کد پستی</p>

          <p class="mt-1 text-sm font-medium text-gray-700">
            {{ displayValue(applicant?.postalCode) }}
          </p>
        </div>

        <div class="sm:col-span-2">
          <p class="text-xs text-gray-400">نشانی</p>

          <p class="mt-1 text-sm leading-6 text-gray-700">
            {{ displayValue(applicant?.address) }}
          </p>
        </div>
      </div>
    </section>

    <!-- ================================================================== -->
    <!-- Documents                                                          -->
    <!-- ================================================================== -->

    <section
      v-if="documents.length"
      class="mt-4 overflow-hidden rounded-xl border border-gray-200 bg-white"
    >
      <div class="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-4 py-3">
        <div class="flex items-center gap-3">
          <div
            class="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-sm font-bold text-gray-600 shadow-sm"
          >
            ۲
          </div>

          <div>
            <h3 class="text-sm font-semibold text-gray-800">مدارک</h3>

            <p class="mt-0.5 text-xs text-gray-400">
              {{ uploadedDocumentsCount }}
              از
              {{ documents.length }}
              مدرک بارگذاری شده
            </p>
          </div>
        </div>

        <button
          v-if="!readOnly"
          type="button"
          @click="emitEdit(2)"
          class="text-xs font-medium text-primary-600 transition hover:text-primary-700"
        >
          ویرایش
        </button>
      </div>

      <div class="divide-y divide-gray-100">
        <div
          v-for="document in documents"
          :key="document.id ?? document.name"
          class="flex items-center justify-between gap-3 px-4 py-3"
        >
          <div class="flex min-w-0 items-center gap-3">
            <div
              class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
              :class="
                document.uploaded ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-400'
              "
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                class="h-4 w-4"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"
                />

                <path stroke-linecap="round" stroke-linejoin="round" d="M14 2v6h6" />
              </svg>
            </div>

            <div class="min-w-0">
              <p class="truncate text-sm font-medium text-gray-700">
                {{ document.name }}
              </p>

              <p v-if="document.fileName" class="mt-0.5 truncate text-xs text-gray-400">
                {{ document.fileName }}
              </p>
            </div>
          </div>

          <span
            class="shrink-0 rounded-full px-2 py-1 text-[11px] font-medium"
            :class="
              document.uploaded ? 'bg-green-50 text-green-700' : 'bg-orange-50 text-orange-600'
            "
          >
            {{ document.uploaded ? 'بارگذاری شده' : 'بارگذاری نشده' }}
          </span>
        </div>
      </div>

      <div
        v-if="hasMissingRequiredDocuments"
        class="border-t border-orange-100 bg-orange-50 px-4 py-3 text-xs text-orange-700"
      >
        بعضی از مدارک الزامی هنوز بارگذاری نشده‌اند.
      </div>
    </section>

    <!-- ================================================================== -->
    <!-- Drone                                                              -->
    <!-- ================================================================== -->

    <section class="mt-4 overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div class="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-4 py-3">
        <div class="flex items-center gap-3">
          <div
            class="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-sm font-bold text-gray-600 shadow-sm"
          >
            ۳
          </div>

          <h3 class="text-sm font-semibold text-gray-800">مشخصات پهپاد</h3>
        </div>

        <button
          v-if="!readOnly"
          type="button"
          @click="emitEdit(3)"
          class="text-xs font-medium text-primary-600 transition hover:text-primary-700"
        >
          ویرایش
        </button>
      </div>

      <div v-if="drone" class="grid grid-cols-1 gap-x-6 gap-y-4 p-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <p class="text-xs text-gray-400">مدل</p>

          <p class="mt-1 text-sm font-medium text-gray-700">
            {{ displayValue(drone.model) }}
          </p>
        </div>

        <div>
          <p class="text-xs text-gray-400">سازنده</p>

          <p class="mt-1 text-sm font-medium text-gray-700">
            {{ displayValue(drone.manufacturer) }}
          </p>
        </div>

        <div>
          <p class="text-xs text-gray-400">شماره سریال</p>

          <p class="mt-1 text-sm font-medium text-gray-700">
            {{ displayValue(drone.serialNumber) }}
          </p>
        </div>

        <div>
          <p class="text-xs text-gray-400">وزن</p>

          <p class="mt-1 text-sm font-medium text-gray-700">
            {{ drone.weightKg !== undefined ? `${drone.weightKg} کیلوگرم` : 'ثبت نشده' }}
          </p>
        </div>

        <div>
          <p class="text-xs text-gray-400">حداکثر ارتفاع پهپاد</p>

          <p class="mt-1 text-sm font-medium text-gray-700">
            {{ drone.maxAltitudeM !== undefined ? `${drone.maxAltitudeM} متر` : 'ثبت نشده' }}
          </p>
        </div>

        <div>
          <p class="text-xs text-gray-400">وضعیت تأیید</p>

          <p
            class="mt-1 text-sm font-medium"
            :class="
              drone.verificationStatus === 'VERIFIED'
                ? 'text-green-600'
                : drone.verificationStatus === 'REJECTED'
                  ? 'text-red-600'
                  : 'text-orange-600'
            "
          >
            {{ verificationLabel }}
          </p>
        </div>
      </div>

      <div v-else class="p-4 text-sm text-orange-600">پهپادی برای این درخواست انتخاب نشده است.</div>
    </section>

    <!-- ================================================================== -->
    <!-- Teammates                                                          -->
    <!-- ================================================================== -->

    <section class="mt-4 overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div class="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-4 py-3">
        <div class="flex items-center gap-3">
          <div
            class="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-sm font-bold text-gray-600 shadow-sm"
          >
            ۴
          </div>

          <h3 class="text-sm font-semibold text-gray-800">هم‌تیمی‌ها</h3>
        </div>

        <button
          v-if="!readOnly"
          type="button"
          @click="emitEdit(4)"
          class="text-xs font-medium text-primary-600 transition hover:text-primary-700"
        >
          ویرایش
        </button>
      </div>

      <div v-if="teamMembers.length" class="divide-y divide-gray-100">
        <div
          v-for="member in teamMembers"
          :key="member.id ?? `${member.firstName}-${member.lastName}`"
          class="flex items-center justify-between gap-3 px-4 py-3"
        >
          <div class="min-w-0">
            <p class="truncate text-sm font-medium text-gray-700">
              {{ member.firstName }} {{ member.lastName }}
            </p>

            <p v-if="member.phone" class="mt-0.5 truncate text-xs text-gray-400" dir="ltr">
              {{ member.phone }}
            </p>
          </div>
        </div>
      </div>

      <div v-else class="p-4 text-sm text-gray-500">
        هم‌تیمی‌ای برای این درخواست انتخاب نشده است.
      </div>
    </section>

    <!-- ================================================================== -->
    <!-- Flight Area                                                        -->
    <!-- ================================================================== -->

    <section class="mt-4 overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div class="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-4 py-3">
        <div class="flex items-center gap-3">
          <div
            class="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-sm font-bold text-gray-600 shadow-sm"
          >
            ۵
          </div>

          <h3 class="text-sm font-semibold text-gray-800">محدوده پرواز</h3>
        </div>

        <button
          v-if="!readOnly"
          type="button"
          @click="emitEdit(5)"
          class="text-xs font-medium text-primary-600 transition hover:text-primary-700"
        >
          ویرایش
        </button>
      </div>

      <div class="p-4">
        <div
          class="flex items-center gap-3 rounded-lg p-3"
          :class="hasFlightArea ? 'bg-green-50 text-green-700' : 'bg-orange-50 text-orange-700'"
        >
          <div
            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
            :class="hasFlightArea ? 'bg-green-100' : 'bg-orange-100'"
          >
            <svg
              v-if="hasFlightArea"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              class="h-4 w-4"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="m5 12 4 4L19 6" />
            </svg>

            <svg
              v-else
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              class="h-4 w-4"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v4" />

              <path stroke-linecap="round" stroke-linejoin="round" d="M12 17h.01" />

              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M10.3 3.7L2.7 17a2 2 0 001.7 3h15.2a2 2 0 001.7-3L13.7 3.7a2 2 0 00-3.4 0z"
              />
            </svg>
          </div>

          <div>
            <p class="text-sm font-medium">
              {{ hasFlightArea ? 'محدوده پرواز مشخص شده است' : 'محدوده پرواز مشخص نشده است' }}
            </p>

            <p class="mt-0.5 text-xs opacity-80">
              {{
                hasFlightArea
                  ? 'محدوده انتخاب‌شده برای بررسی نهایی آماده است.'
                  : 'برای ارسال درخواست باید محدوده را روی نقشه مشخص کنید.'
              }}
            </p>
          </div>
        </div>

        <div class="mt-4 grid grid-cols-1 gap-4 border-t border-gray-100 pt-4 sm:grid-cols-2">
          <div>
            <p class="text-xs text-gray-400">استان محل اجرای عملیات</p>
            <p class="mt-1 text-sm font-medium text-gray-700">
              {{ displayValue(flightProvince) }}
            </p>
          </div>

          <div>
            <p class="text-xs text-gray-400">شهر محل اجرای عملیات</p>
            <p class="mt-1 text-sm font-medium text-gray-700">
              {{ displayValue(flightCity) }}
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- ================================================================== -->
    <!-- Flight Info                                                        -->
    <!-- ================================================================== -->

    <section class="mt-4 overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div class="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-4 py-3">
        <div class="flex items-center gap-3">
          <div
            class="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-sm font-bold text-gray-600 shadow-sm"
          >
            ۶
          </div>

          <h3 class="text-sm font-semibold text-gray-800">اطلاعات پرواز</h3>
        </div>

        <button
          v-if="!readOnly"
          type="button"
          @click="emitEdit(6)"
          class="text-xs font-medium text-primary-600 transition hover:text-primary-700"
        >
          ویرایش
        </button>
      </div>

      <div class="grid grid-cols-1 gap-x-6 gap-y-4 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p class="text-xs text-gray-400">نوع فعالیت</p>

          <p class="mt-1 text-sm font-medium text-gray-700">
            {{ activityLabel }}
          </p>
        </div>

        <div>
          <p class="text-xs text-gray-400">تاریخ پرواز</p>

          <p class="mt-1 text-sm font-medium text-gray-700">
            {{ displayValue(flight?.flightDate) }}
          </p>
        </div>

        <div>
          <p class="text-xs text-gray-400">بازه زمانی</p>

          <p class="mt-1 text-sm font-medium text-gray-700">
            {{
              flight?.flightTimeFrom && flight?.flightTimeTo
                ? `${flight.flightTimeFrom} تا ${flight.flightTimeTo}`
                : 'ثبت نشده'
            }}
          </p>
        </div>

        <div>
          <p class="text-xs text-gray-400">حداکثر ارتفاع</p>

          <p class="mt-1 text-sm font-medium text-gray-700">
            {{ flight?.maxAltitudeM !== undefined ? `${flight.maxAltitudeM} متر` : 'ثبت نشده' }}
          </p>
        </div>

        <div class="sm:col-span-2 lg:col-span-4">
          <p class="text-xs text-gray-400">توضیحات</p>

          <p class="mt-1 whitespace-pre-wrap text-sm leading-6 text-gray-700">
            {{ flight?.description || 'توضیحاتی ثبت نشده است.' }}
          </p>
        </div>
      </div>
    </section>

    <!-- ================================================================== -->
    <!-- Final Confirmation                                                 -->
    <!-- ================================================================== -->

    <div v-if="!readOnly" class="mt-6 rounded-xl border border-gray-200 bg-gray-50 p-4">
      <label class="flex cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          :checked="confirmed"
          class="mt-1 h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
          @change="updateConfirmation"
        />

        <span class="text-sm leading-6 text-gray-700">
          اطلاعات فوق را بررسی کردم و صحت اطلاعات واردشده را تأیید می‌کنم. همچنین درخواست خود را
          برای بررسی و صدور مجوز ارسال می‌کنم.
        </span>
      </label>

      <p
        v-if="hasMissingRequiredDocuments"
        class="mt-3 border-t border-gray-200 pt-3 text-xs text-orange-600"
      >
        توجه: برخی مدارک الزامی هنوز بارگذاری نشده‌اند.
      </p>
    </div>

    <!-- ================================================================== -->
    <!-- Readonly notice                                                    -->
    <!-- ================================================================== -->

    <div
      v-else
      class="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm leading-6 text-blue-700"
    >
      این درخواست در حال حاضر فقط برای مشاهده در دسترس است و امکان ویرایش یا ارسال مجدد از این صفحه
      وجود ندارد.
    </div>
  </div>
</template>
