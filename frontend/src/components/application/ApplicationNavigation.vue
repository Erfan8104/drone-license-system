<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';

const props = withDefaults(
  defineProps<{
    currentStep: number;
    totalSteps: number;
    canContinue?: boolean;
    canSubmit?: boolean;
    submitting?: boolean;
    readOnly?: boolean;
  }>(),
  {
    canContinue: true,
    canSubmit: false,
    submitting: false,
    readOnly: false,
  },
);

const emit = defineEmits<{
  (e: 'previous'): void;
  (e: 'next'): void;
  (e: 'submit'): void;
}>();

const router = useRouter();

const isFirstStep = computed(() => props.currentStep <= 1);

const isLastStep = computed(() => props.currentStep >= props.totalSteps);

const isBusy = computed(() => props.submitting);

function handlePrevious() {
  if (isBusy.value) return;

  if (isFirstStep.value) return;

  emit('previous');
}

function handleNext() {
  if (isBusy.value) return;

  if (isLastStep.value) return;

  if (!props.canContinue) return;

  emit('next');
}

function handleSubmit() {
  if (isBusy.value) return;

  if (!isLastStep.value) return;

  if (!props.canSubmit) return;

  emit('submit');
}

function handleGoHome() {
  if (isBusy.value) return;

  // اگر فرم هنوز قابل ویرایش است، قبل از خروج از کاربر تأیید می‌گیریم
  // تا اطلاعات واردشده به‌صورت ناخواسته از دست نرود
  if (!props.readOnly) {
    const confirmed = window.confirm(
      'اطلاعات واردشده ذخیره نشده است. آیا مطمئن هستید که می‌خواهید به صفحه اصلی بازگردید؟',
    );

    if (!confirmed) return;
  }

  router.push({ name: 'home' });
}
</script>

<template>
  <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between" dir="rtl">
    <!-- ================================================================ -->
    <!-- Navigation Buttons                                               -->
    <!-- ================================================================ -->

    <div class="flex items-center gap-2">
      <!-- Previous -->
      <button
        v-if="!isFirstStep"
        type="button"
        :disabled="isBusy"
        @click="handlePrevious"
        class="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <!-- Arrow right because RTL -->
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          class="h-4 w-4"
        >
          <path stroke-linecap="round" stroke-linejoin="round" d="M13 5l7 7-7 7M20 12H4" />
        </svg>

        <span> بازگشت </span>
      </button>

      <!-- Continue -->
      <button
        v-if="!isLastStep"
        type="button"
        :disabled="isBusy || !canContinue"
        @click="handleNext"
        class="inline-flex items-center justify-center gap-2 rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span> ادامه </span>

        <!-- Arrow left because RTL -->
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          class="h-4 w-4"
        >
          <path stroke-linecap="round" stroke-linejoin="round" d="M11 19l-7-7 7-7M4 12h16" />
        </svg>
      </button>

      <!-- Submit -->
      <button
        v-else-if="!readOnly"
        type="button"
        :disabled="isBusy || !canSubmit"
        @click="handleSubmit"
        class="inline-flex items-center justify-center gap-2 rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <!-- Spinner -->
        <svg
          v-if="submitting"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          class="h-4 w-4 animate-spin"
        >
          <circle
            class="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            stroke-width="4"
          />

          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
        </svg>

        <!-- Send icon -->
        <svg
          v-else
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          class="h-4 w-4"
        >
          <path stroke-linecap="round" stroke-linejoin="round" d="M22 2L11 13" />

          <path stroke-linecap="round" stroke-linejoin="round" d="M22 2l-7 20-4-9-9-4 20-7z" />
        </svg>

        <span>
          {{ submitting ? 'در حال ارسال...' : 'ارسال درخواست' }}
        </span>
      </button>
    </div>

    <!-- ================================================================ -->
    <!-- Go Home                                                          -->
    <!-- ================================================================ -->

    <div class="flex items-center">
      <button
        type="button"
        :disabled="isBusy"
        @click="handleGoHome"
        class="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:border-gray-300 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
      >
        <!-- Home icon -->
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          class="h-4 w-4"
        >
          <path stroke-linecap="round" stroke-linejoin="round" d="M3 11.5 12 4l9 7.5" />

          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M5 10v9a1 1 0 001 1h4v-6h4v6h4a1 1 0 001-1v-9"
          />
        </svg>

        <span> بازگشت به صفحه اصلی </span>
      </button>
    </div>
  </div>
</template>
