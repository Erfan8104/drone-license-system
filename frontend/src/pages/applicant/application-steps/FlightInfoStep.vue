<script setup lang="ts">
import { computed } from 'vue';
import JalaliDateTimePicker from 'vue3-persian-datetime-picker';

import ApplicationStepHeader from '@/components/application/ApplicationStepHeader.vue';

import { ACTIVITY_TYPE_LABELS, type ActivityType } from '@/types/application';

const props = withDefaults(
  defineProps<{
    activityType: ActivityType | '';
    flightDate: string;
    flightTimeFrom: string;
    flightTimeTo: string;
    maxAltitudeM: number;
    description: string;
    errors?: Record<string, string>;
    readOnly?: boolean;
  }>(),
  {
    errors: () => ({}),
    readOnly: false,
  },
);

const emit = defineEmits<{
  (e: 'update:activityType', value: ActivityType | ''): void;
  (e: 'update:flightDate', value: string): void;
  (e: 'update:flightTimeFrom', value: string): void;
  (e: 'update:flightTimeTo', value: string): void;
  (e: 'update:maxAltitudeM', value: number): void;
  (e: 'update:description', value: string): void;
}>();

const activityTypes = computed(() => Object.keys(ACTIVITY_TYPE_LABELS) as ActivityType[]);

const selectedActivityLabel = computed(() => {
  if (!props.activityType) return 'انتخاب نشده';
  return ACTIVITY_TYPE_LABELS[props.activityType] ?? props.activityType;
});

function updateAltitude(event: Event) {
  const value = Number((event.target as HTMLInputElement).value);
  emit('update:maxAltitudeM', Number.isFinite(value) ? value : 0);
}
</script>

<template>
  <div dir="rtl">
    <ApplicationStepHeader
      :step="5"
      title="اطلاعات پرواز"
      description="نوع فعالیت و جزئیات پرواز مورد نظر خود را وارد کنید."
    />

    <!-- نوع فعالیت -->
    <section>
      <div class="mb-3">
        <h3 class="text-sm font-semibold text-gray-800">نوع فعالیت</h3>
        <p class="mt-1 text-xs text-gray-500">
          نوع فعالیتی که برای آن درخواست مجوز دارید انتخاب کنید.
        </p>
      </div>

      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label
          v-for="type in activityTypes"
          :key="type"
          class="relative cursor-pointer rounded-xl border p-4 transition"
          :class="[
            activityType === type
              ? 'border-primary-500 bg-primary-50 ring-1 ring-primary-500'
              : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50',
            readOnly ? 'cursor-default' : '',
          ]"
        >
          <input
            type="radio"
            name="activityType"
            :value="type"
            :checked="activityType === type"
            :disabled="readOnly"
            class="sr-only"
            @change="emit('update:activityType', type)"
          />

          <div class="flex items-center gap-3">
            <div
              class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
              :class="
                activityType === type ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-500'
              "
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
                  d="M12 3l2.5 5.5L20 11l-5.5 2.5L12 19l-2.5-5.5L4 11l5.5-2.5L12 3z"
                />
              </svg>
            </div>

            <div class="min-w-0">
              <p
                class="text-sm font-medium"
                :class="activityType === type ? 'text-primary-700' : 'text-gray-700'"
              >
                {{ ACTIVITY_TYPE_LABELS[type] }}
              </p>
            </div>

            <div
              v-if="activityType === type"
              class="mr-auto flex h-5 w-5 items-center justify-center rounded-full bg-primary-600 text-white"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
                class="h-3 w-3"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="m5 12 4 4L19 6" />
              </svg>
            </div>
          </div>
        </label>
      </div>

      <p v-if="errors.activityType" class="mt-2 text-xs text-red-600">
        {{ errors.activityType }}
      </p>
    </section>

    <!-- تاریخ و ارتفاع (تقویم شمسی) -->
    <section class="mt-7">
      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label class="mb-1.5 block text-sm font-medium text-gray-700">
            تاریخ پرواز
            <span class="text-red-500">*</span>
          </label>

          <!-- حل ارور: v-bind + v-on -->
          <JalaliDateTimePicker
            :model-value="flightDate"
            :locale="'fa'"
            :firstDayOfWeek="6"
            :disabled="readOnly"
            class="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
            @update:model-value="emit('update:flightDate', $event)"
          />

          <p v-if="errors.flightDate" class="mt-1.5 text-xs text-red-600">
            {{ errors.flightDate }}
          </p>
        </div>

        <div>
          <label class="mb-1.5 block text-sm font-medium text-gray-700">
            حداکثر ارتفاع پرواز
            <span class="text-red-500">*</span>
          </label>

          <div class="relative">
            <input
              type="number"
              min="1"
              max="120"
              :value="maxAltitudeM"
              :disabled="readOnly"
              class="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 pl-14 text-sm text-gray-700 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100 disabled:cursor-not-allowed disabled:bg-gray-100"
              :class="
                errors.maxAltitudeM ? 'border-red-300 focus:border-red-500 focus:ring-red-100' : ''
              "
              @input="updateAltitude"
            />
            <span
              class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400"
            >
              متر
            </span>
          </div>

          <p v-if="errors.maxAltitudeM" class="mt-1.5 text-xs text-red-600">
            {{ errors.maxAltitudeM }}
          </p>
          <p v-else class="mt-1.5 text-xs text-gray-400">حداکثر ارتفاع مجاز ۱۲۰ متر است.</p>
        </div>
      </div>
    </section>

    <!-- ساعت‌ها -->
    <section class="mt-7">
      <div class="mb-3">
        <h3 class="text-sm font-semibold text-gray-800">بازه زمانی پرواز</h3>
        <p class="mt-1 text-xs text-gray-500">زمان شروع و پایان فعالیت را مشخص کنید.</p>
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label class="mb-1.5 block text-sm font-medium text-gray-700">
            ساعت شروع
            <span class="text-red-500">*</span>
          </label>

          <input
            type="time"
            lang="fa"
            :value="flightTimeFrom"
            :disabled="readOnly"
            class="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100 disabled:cursor-not-allowed disabled:bg-gray-100"
            @input="emit('update:flightTimeFrom', ($event.target as HTMLInputElement).value)"
          />

          <p v-if="errors.flightTimeFrom" class="mt-1.5 text-xs text-red-600">
            {{ errors.flightTimeFrom }}
          </p>
        </div>

        <div>
          <label class="mb-1.5 block text-sm font-medium text-gray-700">
            ساعت پایان
            <span class="text-red-500">*</span>
          </label>

          <input
            type="time"
            lang="fa"
            :value="flightTimeTo"
            :disabled="readOnly"
            class="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100 disabled:cursor-not-allowed disabled:bg-gray-100"
            @input="emit('update:flightTimeTo', ($event.target as HTMLInputElement).value)"
          />

          <p v-if="errors.flightTimeTo" class="mt-1.5 text-xs text-red-600">
            {{ errors.flightTimeTo }}
          </p>
        </div>
      </div>
    </section>

    <!-- توضیحات -->
    <section class="mt-7">
      <label class="mb-1.5 block text-sm font-medium text-gray-700">توضیحات</label>
      <textarea
        :value="description"
        rows="5"
        maxlength="2000"
        :disabled="readOnly"
        placeholder="در صورت نیاز توضیحات تکمیلی..."
        class="w-full resize-none rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm leading-6 text-gray-700 outline-none transition placeholder:text-gray-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 disabled:cursor-not-allowed disabled:bg-gray-100"
        @input="emit('update:description', ($event.target as HTMLTextAreaElement).value)"
      ></textarea>

      <div class="mt-1 flex items-center justify-between">
        <p class="text-xs text-gray-400">توضیحات اختیاری است.</p>
        <span class="text-xs text-gray-400">{{ description.length }} / ۲۰۰۰</span>
      </div>
    </section>

    <!-- خلاصه -->
    <section class="mt-7 rounded-xl border border-gray-100 bg-gray-50 p-4">
      <h3 class="text-sm font-semibold text-gray-800 mb-3">خلاصه اطلاعات پرواز</h3>
      <div class="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p class="text-xs text-gray-400">نوع فعالیت</p>
          <p class="mt-1 font-medium text-gray-700">{{ selectedActivityLabel }}</p>
        </div>
        <div>
          <p class="text-xs text-gray-400">تاریخ</p>
          <p class="mt-1 font-medium text-gray-700">{{ flightDate || 'انتخاب نشده' }}</p>
        </div>
        <div>
          <p class="text-xs text-gray-400">زمان</p>
          <p class="mt-1 font-medium text-gray-700">
            {{
              flightTimeFrom && flightTimeTo ? `${flightTimeFrom} تا ${flightTimeTo}` : 'مشخص نشده'
            }}
          </p>
        </div>
        <div>
          <p class="text-xs text-gray-400">حداکثر ارتفاع</p>
          <p class="mt-1 font-medium text-gray-700">{{ maxAltitudeM || '-' }} متر</p>
        </div>
      </div>
    </section>
  </div>
</template>
