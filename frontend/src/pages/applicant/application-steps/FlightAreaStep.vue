<script setup lang="ts">
import { computed } from 'vue';
import ApplicationStepHeader from '@/components/application/ApplicationStepHeader.vue';
import FlightAreaMap from '@/components/FlightAreaMap.vue';
import FlightLocationFields from '@/components/application/FlightLocationFields.vue';
import type { GeoJsonPolygon } from '@/types/flightArea';

const props = withDefaults(
  defineProps<{
    modelValue: GeoJsonPolygon | null;
    centerLat?: number;
    centerLng?: number;
    hasSavedArea?: boolean;
    flightProvince?: string;
    flightCity?: string;
    readOnly?: boolean;
  }>(),
  {
    centerLat: 35.6892,
    centerLng: 51.389,
    hasSavedArea: false,
    flightProvince: '',
    flightCity: '',
    readOnly: false,
  },
);

const emit = defineEmits<{
  (e: 'update:modelValue', value: GeoJsonPolygon | null): void;
  (e: 'change'): void;
  (e: 'update:flightProvince', value: string): void;
  (e: 'update:flightCity', value: string): void;
}>();

const hasArea = computed(() => {
  return !!props.modelValue;
});

function handleAreaUpdate(value: GeoJsonPolygon | null) {
  emit('update:modelValue', value);
  emit('change');
}
</script>

<template>
  <section dir="rtl">
    <ApplicationStepHeader
      :step="4"
      title="تعیین محدوده پرواز"
      description="محدوده‌ای که قصد انجام پرواز در آن را دارید روی نقشه مشخص کنید."
    />

    <!-- راهنمای مرحله -->
    <div class="mb-5 rounded-xl border border-blue-100 bg-blue-50 p-4">
      <div class="flex items-start gap-3">
        <div
          class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            class="h-5 w-5"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M12 21s7-4.35 7-10a7 7 0 1 0-14 0c0 5.65 7 10 7 10Z"
            />
            <circle cx="12" cy="11" r="2.5" />
          </svg>
        </div>

        <div>
          <p class="text-sm font-semibold text-blue-800">محدوده پرواز را روی نقشه مشخص کنید</p>

          <p class="mt-1 text-xs leading-6 text-blue-700">
            ابتدا گزینه «شروع رسم محدوده» را انتخاب کنید و سپس با کلیک روی نقشه، نقاط مرزی محدوده
            پرواز را مشخص کنید.
          </p>
        </div>
      </div>
    </div>

    <!-- محل اجرای عملیات -->
    <div class="mb-5 rounded-2xl border border-gray-200 bg-white p-4">
      <div class="mb-4">
        <p class="text-sm font-semibold text-gray-800">محل اجرای عملیات پروازی</p>
        <p class="mt-1 text-xs leading-6 text-gray-500">
          استان و شهری که قرار است عملیات پهپادی در آن انجام شود را وارد کنید.
        </p>
      </div>

      <FlightLocationFields
        :province="flightProvince"
        :city="flightCity"
        :disabled="readOnly"
        @update:province="emit('update:flightProvince', $event)"
        @update:city="emit('update:flightCity', $event)"
      />
    </div>

    <!-- وضعیت محدوده -->
    <div
      class="mb-4 rounded-xl border p-4"
      :class="hasArea ? 'border-green-100 bg-green-50' : 'border-amber-100 bg-amber-50'"
    >
      <div class="flex items-center gap-3">
        <div
          class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
          :class="hasArea ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600'"
        >
          <!-- Success icon -->
          <svg
            v-if="hasArea"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            class="h-5 w-5"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="m5 12 4 4L19 6" />
          </svg>

          <!-- Warning icon -->
          <svg
            v-else
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            class="h-5 w-5"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v4" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 17h.01" />
            <circle cx="12" cy="12" r="9" />
          </svg>
        </div>

        <div>
          <p class="text-sm font-semibold" :class="hasArea ? 'text-green-800' : 'text-amber-800'">
            {{ hasArea ? 'محدوده پرواز انتخاب شده است' : 'هنوز محدوده‌ای انتخاب نشده است' }}
          </p>

          <p class="mt-0.5 text-xs" :class="hasArea ? 'text-green-700' : 'text-amber-700'">
            {{
              hasArea
                ? hasSavedArea
                  ? 'محدوده ذخیره‌شده آماده بررسی است.'
                  : 'محدوده انتخاب‌شده هنوز ذخیره نهایی نشده است.'
                : 'لطفاً یک محدوده حداقل سه‌نقطه‌ای روی نقشه ترسیم کنید.'
            }}
          </p>
        </div>
      </div>
    </div>

    <!-- Map Card -->
    <div class="overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <!-- Map Header -->
      <div class="border-b border-gray-100 bg-gray-50 px-4 py-3">
        <div class="flex items-center justify-between gap-3">
          <div>
            <p class="text-sm font-semibold text-gray-800">نقشه محدوده پرواز</p>

            <p class="mt-1 text-xs text-gray-500">
              محدوده عملیات پروازی خود را روی نقشه ترسیم کنید.
            </p>
          </div>

          <span
            v-if="hasSavedArea"
            class="shrink-0 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700"
          >
            ذخیره شده
          </span>
        </div>
      </div>

      <!-- Map -->
      <div class="p-3 sm:p-4">
        <FlightAreaMap
          :model-value="modelValue"
          :read-only="readOnly"
          :center-lat="centerLat"
          :center-lng="centerLng"
          @update:model-value="handleAreaUpdate"
        />
      </div>
    </div>

    <!-- توضیحات پایین نقشه -->
    <div class="mt-4 grid gap-3 sm:grid-cols-3">
      <div class="rounded-xl border border-gray-100 bg-gray-50 p-3">
        <p class="text-xs font-semibold text-gray-700">شروع رسم</p>

        <p class="mt-1 text-xs leading-5 text-gray-500">
          برای ایجاد محدوده، روی «شروع رسم محدوده» کلیک کنید.
        </p>
      </div>

      <div class="rounded-xl border border-gray-100 bg-gray-50 p-3">
        <p class="text-xs font-semibold text-gray-700">حداقل سه نقطه</p>

        <p class="mt-1 text-xs leading-5 text-gray-500">
          محدوده باید حداقل سه نقطه داشته باشد تا به صورت Polygon ذخیره شود.
        </p>
      </div>

      <div class="rounded-xl border border-gray-100 bg-gray-50 p-3">
        <p class="text-xs font-semibold text-gray-700">ویرایش محدوده</p>

        <p class="mt-1 text-xs leading-5 text-gray-500">
          بعد از رسم می‌توانید نقاط محدوده را جابه‌جا، حذف یا اضافه کنید.
        </p>
      </div>
    </div>
  </section>
</template>
