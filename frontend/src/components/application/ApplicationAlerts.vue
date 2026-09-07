<script setup lang="ts">
import { computed } from 'vue';

type AlertType = 'error' | 'success' | 'warning' | 'info';

interface AlertItem {
  type: AlertType;
  message: string;
  dismissible?: boolean;
}

const props = withDefaults(
  defineProps<{
    error?: string;
    success?: string;
    warning?: string;
    info?: string;
    correctionMessage?: string;
  }>(),
  {
    error: '',
    success: '',
    warning: '',
    info: '',
    correctionMessage: '',
  },
);

const emit = defineEmits<{
  (e: 'dismiss', type: AlertType): void;
}>();

const alerts = computed<AlertItem[]>(() => {
  const result: AlertItem[] = [];

  if (props.error) {
    result.push({
      type: 'error',
      message: props.error,
      dismissible: true,
    });
  }

  if (props.success) {
    result.push({
      type: 'success',
      message: props.success,
      dismissible: true,
    });
  }

  if (props.warning) {
    result.push({
      type: 'warning',
      message: props.warning,
      dismissible: true,
    });
  }

  if (props.info) {
    result.push({
      type: 'info',
      message: props.info,
      dismissible: true,
    });
  }

  if (props.correctionMessage) {
    result.push({
      type: 'warning',
      message: props.correctionMessage,
      dismissible: false,
    });
  }

  return result;
});

function alertClasses(type: AlertType) {
  switch (type) {
    case 'error':
      return {
        container: 'border-red-200 bg-red-50 text-red-800',
        icon: 'text-red-600',
      };

    case 'success':
      return {
        container: 'border-green-200 bg-green-50 text-green-800',
        icon: 'text-green-600',
      };

    case 'warning':
      return {
        container: 'border-amber-200 bg-amber-50 text-amber-800',
        icon: 'text-amber-600',
      };

    case 'info':
      return {
        container: 'border-blue-200 bg-blue-50 text-blue-800',
        icon: 'text-blue-600',
      };
  }
}
</script>

<template>
  <div v-if="alerts.length" class="mb-6 space-y-3" dir="rtl" aria-live="polite">
    <div
      v-for="(alert, index) in alerts"
      :key="`${alert.type}-${index}`"
      class="flex items-start gap-3 rounded-xl border px-4 py-3.5"
      :class="alertClasses(alert.type).container"
      role="alert"
    >
      <!-- آیکون -->
      <div class="mt-0.5 shrink-0" :class="alertClasses(alert.type).icon">
        <!-- Error -->
        <svg
          v-if="alert.type === 'error'"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          class="h-5 w-5"
        >
          <circle cx="12" cy="12" r="9" />
          <path stroke-linecap="round" d="M12 8v4" />
          <path stroke-linecap="round" d="M12 16h.01" />
        </svg>

        <!-- Success -->
        <svg
          v-else-if="alert.type === 'success'"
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

        <!-- Warning -->
        <svg
          v-else-if="alert.type === 'warning'"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          class="h-5 w-5"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M10.3 3.7 2.5 17a2 2 0 0 0 1.7 3h15.6a2 2 0 0 0 1.7-3L13.7 3.7a2 2 0 0 0-3.4 0Z"
          />
          <path stroke-linecap="round" d="M12 9v4" />
          <path stroke-linecap="round" d="M12 16h.01" />
        </svg>

        <!-- Info -->
        <svg
          v-else
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          class="h-5 w-5"
        >
          <circle cx="12" cy="12" r="9" />
          <path stroke-linecap="round" d="M12 11v5" />
          <path stroke-linecap="round" d="M12 8h.01" />
        </svg>
      </div>

      <!-- متن -->
      <div class="min-w-0 flex-1">
        <p class="text-sm font-medium leading-6">
          {{ alert.message }}
        </p>
      </div>

      <!-- بستن -->
      <button
        v-if="alert.dismissible"
        type="button"
        class="shrink-0 rounded-md p-1 opacity-60 transition hover:bg-black/5 hover:opacity-100"
        :aria-label="'بستن پیام'"
        @click="emit('dismiss', alert.type)"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          class="h-4 w-4"
        >
          <path stroke-linecap="round" stroke-linejoin="round" d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
    </div>
  </div>
</template>
