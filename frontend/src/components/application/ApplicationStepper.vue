<script setup lang="ts">
import { computed } from 'vue';

export interface ApplicationStep {
  id: number;
  title: string;
  description?: string;
  completed?: boolean;
  disabled?: boolean;
}

const props = withDefaults(
  defineProps<{
    steps: ApplicationStep[];
    currentStep: number;
  }>(),
  {
    steps: () => [],
    currentStep: 1,
  },
);

const emit = defineEmits<{
  (e: 'change', step: number): void;
}>();

function isCompleted(step: ApplicationStep) {
  return step.id < props.currentStep || step.completed === true;
}

function isCurrent(step: ApplicationStep) {
  return step.id === props.currentStep;
}

function isClickable(step: ApplicationStep) {
  if (step.disabled) return false;

  // فقط مراحل قبلی و مرحله فعلی قابل کلیک هستند.
  return step.id <= props.currentStep;
}

function handleStepClick(step: ApplicationStep) {
  if (!isClickable(step)) return;

  emit('change', step.id);
}

const progressWidth = computed(() => {
  if (props.steps.length <= 1) return 0;

  const currentIndex = Math.max(
    0,
    props.steps.findIndex((step) => step.id === props.currentStep),
  );

  return (currentIndex / (props.steps.length - 1)) * 100;
});
</script>

<template>
  <div class="w-full">
    <!-- Desktop / Tablet -->
    <div class="hidden md:block">
      <div class="relative px-4">
        <!-- خط پس‌زمینه -->
        <div class="absolute top-5 right-[8%] left-[8%] h-0.5 bg-gray-200" aria-hidden="true"></div>

        <!-- خط پیشرفت -->
        <div
          class="absolute top-5 right-[8%] h-0.5 bg-primary-600 transition-all duration-300"
          :style="{
            width: `${(progressWidth * 84) / 100}%`,
          }"
          aria-hidden="true"
        ></div>

        <div class="relative z-10 flex items-start justify-between" dir="rtl">
          <div
            v-for="step in steps"
            :key="step.id"
            class="flex min-w-0 flex-1 flex-col items-center"
          >
            <!-- شماره مرحله -->
            <button
              type="button"
              :disabled="!isClickable(step)"
              @click="handleStepClick(step)"
              class="relative flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-semibold transition-all duration-200"
              :class="[
                isCurrent(step)
                  ? 'border-primary-600 bg-primary-600 text-white shadow-md shadow-primary-100'
                  : isCompleted(step)
                    ? 'border-primary-600 bg-white text-primary-600'
                    : 'border-gray-200 bg-gray-100 text-gray-400',

                isClickable(step) ? 'cursor-pointer hover:scale-105' : 'cursor-default',
              ]"
            >
              <!-- تیک مراحل تکمیل‌شده -->
              <svg
                v-if="isCompleted(step) && !isCurrent(step)"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
                class="h-5 w-5"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="m5 12 4 4L19 6" />
              </svg>

              <span v-else>
                {{ step.id }}
              </span>
            </button>

            <!-- عنوان -->
            <button
              type="button"
              :disabled="!isClickable(step)"
              @click="handleStepClick(step)"
              class="mt-3 text-center text-sm font-medium transition-colors"
              :class="[
                isCurrent(step)
                  ? 'text-primary-700'
                  : isCompleted(step)
                    ? 'text-gray-700'
                    : 'text-gray-400',

                isClickable(step) ? 'cursor-pointer' : 'cursor-default',
              ]"
            >
              {{ step.title }}
            </button>

            <!-- توضیح -->
            <span
              v-if="step.description"
              class="mt-1 max-w-[120px] text-center text-xs text-gray-400"
            >
              {{ step.description }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Mobile -->
    <div class="md:hidden">
      <div class="rounded-xl border border-gray-100 bg-gray-50 p-4">
        <div class="flex items-center justify-between" dir="rtl">
          <div class="flex items-center gap-3">
            <!-- شماره مرحله فعلی -->
            <div
              class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-600 text-sm font-bold text-white shadow-sm"
            >
              {{ currentStep }}
            </div>

            <div>
              <p class="text-xs text-gray-500">مرحله {{ currentStep }} از {{ steps.length }}</p>

              <p class="mt-0.5 text-sm font-semibold text-gray-800">
                {{ steps.find((step) => step.id === currentStep)?.title }}
              </p>
            </div>
          </div>

          <!-- درصد پیشرفت -->
          <div class="text-left">
            <span class="text-xs font-medium text-gray-500">
              {{ Math.round(progressWidth) }}٪
            </span>
          </div>
        </div>

        <!-- progress -->
        <div class="mt-4 h-1.5 overflow-hidden rounded-full bg-gray-200">
          <div
            class="h-full rounded-full bg-primary-600 transition-all duration-300"
            :style="{ width: `${Math.max(progressWidth, 8)}%` }"
          ></div>
        </div>
      </div>
    </div>
  </div>
</template>
