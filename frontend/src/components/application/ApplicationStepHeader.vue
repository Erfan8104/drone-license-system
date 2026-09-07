<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string;
    description?: string;
    step?: number;
  }>(),
  {
    description: '',
    step: undefined,
  },
);
</script>

<template>
  <div class="mb-6" dir="rtl">
    <div class="flex items-start gap-3">
      <!-- شماره مرحله -->
      <div
        v-if="step"
        class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-50 text-sm font-bold text-primary-700"
      >
        {{ step }}
      </div>

      <!-- عنوان و توضیح -->
      <div class="min-w-0">
        <h2 class="text-lg font-bold leading-7 text-gray-800">
          {{ title }}
        </h2>

        <p v-if="description" class="mt-1 text-sm leading-6 text-gray-500">
          {{ description }}
        </p>
      </div>
    </div>

    <!-- خط جداکننده -->
    <div class="mt-5 h-px bg-gray-100"></div>
  </div>
</template>
