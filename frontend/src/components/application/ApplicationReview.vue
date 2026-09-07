<script setup lang="ts">
import { computed } from 'vue';

interface ReviewItem {
  label: string;
  value: unknown; // قبلاً: string | number | null | undefined
}
interface ReviewSection {
  title: string;
  items: ReviewItem[];
}

const props = withDefaults(
  defineProps<{
    applicant?: Record<string, unknown>;
    drone?: Record<string, unknown>;
    flight?: Record<string, unknown>;
    flightArea?: Record<string, unknown>;
    documents?: Array<Record<string, unknown>>;
    readOnly?: boolean;
  }>(),
  {
    applicant: () => ({}),
    drone: () => ({}),
    flight: () => ({}),
    flightArea: () => ({}),
    documents: () => [],
    readOnly: false,
  },
);

const emit = defineEmits<{
  (e: 'edit', step: number): void;
}>();

function valueOrDash(value: unknown): string {
  if (value === null || value === undefined || value === '') {
    return '—';
  }

  return String(value);
}

function formatDate(value: unknown): string {
  if (!value) return '—';

  const date = new Date(String(value));

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return new Intl.DateTimeFormat('fa-IR').format(date);
}

function formatTime(value: unknown): string {
  if (!value) return '—';

  return String(value).slice(0, 5);
}

const sections = computed<ReviewSection[]>(() => [
  {
    title: 'اطلاعات متقاضی',
    items: [
      {
        label: 'نام و نام خانوادگی',
        value: props.applicant.fullName ?? props.applicant.name,
      },
      {
        label: 'کد ملی',
        value: props.applicant.nationalId ?? props.applicant.national_id,
      },
      {
        label: 'شماره تماس',
        value: props.applicant.phone ?? props.applicant.mobile,
      },
      {
        label: 'شهر',
        value: props.applicant.city,
      },
    ],
  },

  {
    title: 'مشخصات پهپاد',
    items: [
      {
        label: 'مدل پهپاد',
        value: props.drone.model ?? props.drone.name,
      },
      {
        label: 'سازنده',
        value: props.drone.manufacturer,
      },
      {
        label: 'شماره سریال',
        value: props.drone.serialNumber ?? props.drone.serial_number,
      },
      {
        label: 'وزن',
        value: props.drone.weightKg ? `${props.drone.weightKg} کیلوگرم` : undefined,
      },
    ],
  },

  {
    title: 'اطلاعات پرواز',
    items: [
      {
        label: 'نوع فعالیت',
        value: props.flight.activityTypeLabel ?? props.flight.activityType,
      },
      {
        label: 'تاریخ پرواز',
        value: formatDate(props.flight.flightDate),
      },
      {
        label: 'زمان شروع',
        value: formatTime(props.flight.flightTimeFrom),
      },
      {
        label: 'زمان پایان',
        value: formatTime(props.flight.flightTimeTo),
      },
      {
        label: 'حداکثر ارتفاع',
        value: props.flight.maxAltitudeM ? `${props.flight.maxAltitudeM} متر` : undefined,
      },
    ],
  },

  {
    title: 'محدوده پرواز',
    items: [
      {
        label: 'عرض جغرافیایی مرکز',
        value: props.flightArea.centerLat,
      },
      {
        label: 'طول جغرافیایی مرکز',
        value: props.flightArea.centerLng,
      },
      {
        label: 'وضعیت محدوده',
        value: props.flightArea.geometry
          ? 'محدوده روی نقشه مشخص شده است'
          : 'محدوده‌ای ثبت نشده است',
      },
    ],
  },
]);

const documentCount = computed(() => props.documents.length);
</script>

<template>
  <div class="space-y-5" dir="rtl">
    <!-- توضیح -->
    <div class="rounded-xl border border-primary-100 bg-primary-50 px-4 py-4">
      <div class="flex items-start gap-3">
        <div class="mt-0.5 shrink-0 text-primary-600">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            class="h-5 w-5"
          >
            <circle cx="12" cy="12" r="9" />
            <path stroke-linecap="round" d="M12 11v5" />
            <path stroke-linecap="round" d="M12 8h.01" />
          </svg>
        </div>

        <p class="text-sm leading-6 text-primary-800">
          اطلاعات زیر را با دقت بررسی کنید. پس از ارسال نهایی، درخواست برای بررسی کارشناسی ارسال
          خواهد شد.
        </p>
      </div>
    </div>

    <!-- بخش‌های اطلاعات -->
    <div
      v-for="(section, sectionIndex) in sections"
      :key="section.title"
      class="overflow-hidden rounded-xl border border-gray-200 bg-white"
    >
      <!-- Header -->
      <div
        class="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-4 py-3.5"
      >
        <div class="flex items-center gap-2">
          <div
            class="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-100 text-xs font-bold text-primary-700"
          >
            {{ sectionIndex + 1 }}
          </div>

          <h3 class="text-sm font-bold text-gray-800">
            {{ section.title }}
          </h3>
        </div>

        <!-- ویرایش -->
        <button
          v-if="!readOnly"
          type="button"
          class="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-primary-700 transition hover:bg-primary-50"
          @click="emit('edit', sectionIndex + 1)"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            class="h-3.5 w-3.5"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="m16.862 3.487 3.651 3.651M5 20h4l10.5-10.5a2.121 2.121 0 0 0 0-3l-1-1a2.121 2.121 0 0 0-3 0L5 16v4Z"
            />
          </svg>

          ویرایش
        </button>
      </div>

      <!-- Content -->
      <div class="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
        <div
          v-for="item in section.items"
          :key="item.label"
          class="border-b border-gray-100 px-4 py-3 last:border-b-0 sm:last:border-b"
        >
          <p class="text-xs text-gray-400">
            {{ item.label }}
          </p>

          <p class="mt-1 text-sm font-medium text-gray-800">
            {{ valueOrDash(item.value) }}
          </p>
        </div>
      </div>
    </div>

    <!-- مدارک -->
    <div v-if="documents.length" class="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div
        class="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-4 py-3.5"
      >
        <div class="flex items-center gap-2">
          <div
            class="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-100 text-xs font-bold text-primary-700"
          >
            5
          </div>

          <h3 class="text-sm font-bold text-gray-800">مدارک</h3>
        </div>

        <button
          v-if="!readOnly"
          type="button"
          class="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-primary-700 transition hover:bg-primary-50"
          @click="emit('edit', 5)"
        >
          ویرایش
        </button>
      </div>

      <div class="px-4 py-3">
        <div class="flex items-center gap-2 text-sm text-gray-700">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            class="h-5 w-5 text-green-600"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M5 12.5 9 16l10-10" />
          </svg>

          {{ documentCount }} مدرک آماده ارسال است.
        </div>
      </div>
    </div>

    <!-- تأیید نهایی -->
    <div v-if="!readOnly" class="rounded-xl border border-gray-200 bg-gray-50 px-4 py-4">
      <label class="flex cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          class="mt-1 h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
        />

        <span class="text-sm leading-6 text-gray-700">
          صحت اطلاعات واردشده را بررسی کرده‌ام و تأیید می‌کنم که اطلاعات این درخواست صحیح است.
        </span>
      </label>
    </div>
  </div>
</template>
