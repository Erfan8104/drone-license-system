<script setup lang="ts">
import { Bell, CalendarDays, Menu, UserCircle } from 'lucide-vue-next';

import { computed } from 'vue';

import { useAuthStore } from '@/stores/auth.store';

const emit = defineEmits<{
  toggleSidebar: [];
}>();

const authStore = useAuthStore();

const currentDate = computed(() => {
  return new Intl.DateTimeFormat('fa-IR', {
    weekday: 'long',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
});

const roleLabel = computed(() => {
  switch (authStore.role) {
    case 'APPLICANT':
      return 'متقاضی';
    case 'COMPANY':
      return 'شرکت';
    case 'ADMIN':
      return 'مدیر سیستم';
    default:
      return 'کاربر';
  }
});
</script>

<template>
  <header
    class="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-4 shadow-sm sm:px-6"
  >
    <!-- Right side -->
    <div class="flex items-center gap-3 sm:gap-4">
      <!-- Mobile Menu -->
      <button
        type="button"
        class="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50 lg:hidden"
        aria-label="باز کردن منو"
        @click="emit('toggleSidebar')"
      >
        <Menu :size="21" />
      </button>

      <!-- User -->
      <div
        class="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-600"
      >
        <UserCircle :size="24" />
      </div>

      <div class="hidden sm:block">
        <p class="text-sm font-bold text-slate-800">
          {{ authStore.user?.fullName || 'کاربر' }}
        </p>

        <div class="mt-1 flex items-center gap-2">
          <span class="h-1.5 w-1.5 rounded-full bg-emerald-500" />

          <span class="text-xs text-slate-500">
            {{ roleLabel }}
          </span>
        </div>
      </div>
    </div>

    <!-- Left side -->
    <div class="flex items-center gap-3 sm:gap-6">
      <!-- Date -->
      <div class="flex items-center gap-2 text-slate-500">
        <CalendarDays :size="18" class="shrink-0" />

        <span class="hidden text-xs sm:inline sm:text-sm">
          {{ currentDate }}
        </span>
      </div>

      <!-- Notification -->
      <button
        type="button"
        class="relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
        aria-label="اعلان‌ها"
      >
        <Bell :size="20" />

        <span class="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
      </button>
    </div>
  </header>
</template>
