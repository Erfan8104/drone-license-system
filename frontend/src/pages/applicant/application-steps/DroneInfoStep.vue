<script setup lang="ts">
import { computed } from 'vue';
import ApplicationStepHeader from '@/components/application/ApplicationStepHeader.vue';
import type { Drone } from '@/types/drone';

const props = withDefaults(
  defineProps<{
    modelValue: string;
    drones: Drone[];
    readOnly?: boolean;
  }>(),
  {
    readOnly: false,
  },
);

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
}>();

const selectedDrone = computed(() => props.drones.find((drone) => drone.id === props.modelValue));

function selectDrone(droneId: string) {
  if (props.readOnly) return;

  emit('update:modelValue', droneId);
}

function formatWeight(value: number | null | undefined) {
  if (value === null || value === undefined) {
    return '—';
  }

  return `${value} کیلوگرم`;
}

function formatAltitude(value: number | null | undefined) {
  if (value === null || value === undefined) {
    return '—';
  }

  return `${value} متر`;
}

function verificationLabel(status: string | undefined) {
  switch (status) {
    case 'VERIFIED':
      return 'تأیید شده';

    case 'PENDING':
      return 'در انتظار تأیید';

    case 'REJECTED':
      return 'رد شده';

    default:
      return status || 'نامشخص';
  }
}

function verificationClass(status: string | undefined) {
  switch (status) {
    case 'VERIFIED':
      return 'bg-green-50 text-green-700';

    case 'REJECTED':
      return 'bg-red-50 text-red-700';

    case 'PENDING':
      return 'bg-amber-50 text-amber-700';

    default:
      return 'bg-gray-100 text-gray-600';
  }
}
</script>

<template>
  <div dir="rtl">
    <ApplicationStepHeader
      :step="3"
      title="مشخصات پهپاد"
      description="پهپادی را که قصد استفاده از آن در این پرواز دارید انتخاب کنید."
    />

    <!-- Empty state -->
    <div
      v-if="!drones.length"
      class="rounded-xl border border-dashed border-gray-300 bg-gray-50 px-5 py-10 text-center"
    >
      <div
        class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.7"
          class="h-6 w-6"
        >
          <path stroke-linecap="round" stroke-linejoin="round" d="M3 11.5 12 5l9 6.5" />

          <path stroke-linecap="round" stroke-linejoin="round" d="M5 10.5V20h14v-9.5" />

          <path stroke-linecap="round" stroke-linejoin="round" d="M9 20v-5h6v5" />
        </svg>
      </div>

      <p class="mt-3 text-sm font-semibold text-gray-700">هنوز پهپادی ثبت نکرده‌اید</p>

      <p class="mt-1 text-xs leading-5 text-gray-500">
        ابتدا یک پهپاد به حساب کاربری خود اضافه کنید.
      </p>
    </div>

    <!-- Drone list -->
    <div v-else class="space-y-3">
      <div
        v-for="drone in drones"
        :key="drone.id"
        class="cursor-pointer rounded-xl border bg-white p-4 transition-all"
        :class="
          drone.id === modelValue
            ? 'border-primary-500 bg-primary-50/30 ring-2 ring-primary-100'
            : 'border-gray-200 hover:border-primary-300 hover:bg-gray-50'
        "
        @click="selectDrone(drone.id)"
      >
        <div class="flex items-start gap-4">
          <!-- Radio -->
          <div class="pt-1">
            <input
              type="radio"
              name="application-drone"
              :value="drone.id"
              :checked="drone.id === modelValue"
              :disabled="readOnly"
              class="h-4 w-4 border-gray-300 text-primary-600 focus:ring-primary-500"
              @click.stop
              @change="selectDrone(drone.id)"
            />
          </div>

          <!-- Drone icon -->
          <div
            class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
            :class="
              drone.id === modelValue
                ? 'bg-primary-100 text-primary-700'
                : 'bg-gray-100 text-gray-500'
            "
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.6"
              class="h-6 w-6"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v8M8 12h8" />

              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="m6 6 3 3M18 6l-3 3M6 18l3-3M18 18l-3-3"
              />

              <circle cx="6" cy="6" r="2" />

              <circle cx="18" cy="6" r="2" />

              <circle cx="6" cy="18" r="2" />

              <circle cx="18" cy="18" r="2" />
            </svg>
          </div>

          <!-- Main info -->
          <div class="min-w-0 flex-1">
            <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 class="text-sm font-bold text-gray-800">
                  {{ drone.model }}
                </h3>

                <p class="mt-1 text-xs text-gray-500">
                  {{ drone.manufacturer }}
                </p>
              </div>

              <span
                class="w-fit rounded-full px-2.5 py-1 text-[11px] font-medium"
                :class="verificationClass(drone.verificationStatus)"
              >
                {{ verificationLabel(drone.verificationStatus) }}
              </span>
            </div>

            <!-- Drone details -->
            <div class="mt-4 grid grid-cols-2 gap-3 border-t border-gray-100 pt-3 sm:grid-cols-4">
              <div>
                <p class="text-[11px] text-gray-400">شماره سریال</p>

                <p class="mt-1 truncate text-xs font-medium text-gray-700" dir="ltr">
                  {{ drone.serialNumber || '—' }}
                </p>
              </div>

              <div>
                <p class="text-[11px] text-gray-400">وزن</p>

                <p class="mt-1 text-xs font-medium text-gray-700">
                  {{ formatWeight(drone.weightKg) }}
                </p>
              </div>

              <div>
                <p class="text-[11px] text-gray-400">حداکثر ارتفاع</p>

                <p class="mt-1 text-xs font-medium text-gray-700">
                  {{ formatAltitude(drone.maxAltitudeM) }}
                </p>
              </div>

              <div>
                <p class="text-[11px] text-gray-400">وضعیت</p>

                <p class="mt-1 text-xs font-medium text-gray-700">
                  {{ verificationLabel(drone.verificationStatus) }}
                </p>
              </div>
            </div>
          </div>

          <!-- Selected check -->
          <div v-if="drone.id === modelValue" class="shrink-0 text-primary-600">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              class="h-5 w-5"
            >
              <circle cx="12" cy="12" r="9" />

              <path stroke-linecap="round" stroke-linejoin="round" d="m8 12 2.5 2.5L16 9" />
            </svg>
          </div>
        </div>
      </div>
    </div>

    <!-- Selected drone summary -->
    <div v-if="selectedDrone" class="mt-5 rounded-xl border border-green-200 bg-green-50 px-4 py-4">
      <div class="flex items-start gap-3">
        <div class="mt-0.5 shrink-0 text-green-600">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            class="h-5 w-5"
          >
            <circle cx="12" cy="12" r="9" />

            <path stroke-linecap="round" stroke-linejoin="round" d="m8 12 2.5 2.5L16 9" />
          </svg>
        </div>

        <div>
          <p class="text-sm font-semibold text-green-800">پهپاد انتخاب‌شده</p>

          <p class="mt-1 text-xs leading-5 text-green-700">
            {{ selectedDrone.manufacturer }}
            {{ selectedDrone.model }}
            با شماره سریال
            <span dir="ltr">
              {{ selectedDrone.serialNumber }}
            </span>
            برای این درخواست انتخاب شده است.
          </p>
        </div>
      </div>
    </div>

    <!-- Read only -->
    <div v-if="readOnly" class="mt-5 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
      <p class="text-xs leading-5 text-gray-500">انتخاب پهپاد در این درخواست قابل ویرایش نیست.</p>
    </div>
  </div>
</template>
