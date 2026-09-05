<script setup lang="ts">
import ApplicantLayout from '@/layouts/ApplicantLayout.vue';
import { useAppStore } from '@/stores/app.store';
import { useAuthStore } from '@/stores/auth.store';
import { onMounted } from 'vue';

const appStore = useAppStore();
const authStore = useAuthStore();

onMounted(() => {
  appStore.checkBackendHealth();
});
</script>

<template>
  <ApplicantLayout>
    <div class="bg-white rounded-xl shadow p-6">
      <h1 class="text-xl font-bold text-primary-700 mb-1">خوش آمدید، {{ authStore.user?.fullName }}</h1>
      <p class="text-gray-500 text-sm mb-4">Phase 2 — احراز هویت با موفقیت راه‌اندازی شد</p>

      <div class="flex items-center gap-2 text-sm">
        <span class="text-gray-500">وضعیت اتصال به سرور:</span>
        <span
          class="px-3 py-1 rounded-full font-medium"
          :class="{
            'bg-yellow-100 text-yellow-700': appStore.backendStatus === 'unknown',
            'bg-green-100 text-green-700': appStore.backendStatus === 'ok',
            'bg-red-100 text-red-700': appStore.backendStatus === 'error',
          }"
        >
          {{
            appStore.backendStatus === 'ok'
              ? 'متصل ✓'
              : appStore.backendStatus === 'error'
                ? 'عدم اتصال ✕'
                : 'در حال بررسی...'
          }}
        </span>
      </div>

      <div class="mt-6 text-sm text-gray-600 space-y-1">
        <p><span class="text-gray-400">نقش:</span> {{ authStore.role }}</p>
        <p><span class="text-gray-400">ایمیل:</span> {{ authStore.user?.email }}</p>
      </div>

      <div class="flex gap-3 mt-6">
        <RouterLink
          to="/drones"
          class="px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium transition"
        >
          مدیریت پهپادها
        </RouterLink>
        <RouterLink
          to="/profile"
          class="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 text-sm font-medium transition"
        >
          تکمیل پروفایل
        </RouterLink>
      </div>
    </div>
  </ApplicantLayout>
</template>
