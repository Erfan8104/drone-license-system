<script setup lang="ts">
import { Bell, CalendarDays, Menu, UserCircle } from 'lucide-vue-next';

import { computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';

import { useAuthStore } from '@/stores/auth.store';
import { useNotificationsStore } from '@/stores/notification.store';

const emit = defineEmits<{
  toggleSidebar: [];
}>();

const authStore = useAuthStore();
const notificationsStore = useNotificationsStore();
const router = useRouter();

onMounted(() => {
  notificationsStore.fetchUnreadCount();
});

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

function goToNotifications() {
  router.push('/notifications');
}
</script>

<template>
  <header
    class="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/80 px-4 shadow-[0_8px_30px_rgba(15,23,42,0.04)] backdrop-blur-xl sm:px-6 lg:px-8"
  >
    <!-- Right side -->
    <div class="flex items-center gap-3 sm:gap-4">
      <!-- Mobile Menu -->
      <button
        type="button"
        class="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-cyan-200 hover:bg-cyan-50 hover:text-cyan-700 lg:hidden"
        aria-label="باز کردن منو"
        @click="emit('toggleSidebar')"
      >
        <Menu :size="21" />
      </button>

      <!-- User -->
      <div
        class="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-700 text-white shadow-lg shadow-cyan-900/15"
      >
        <UserCircle :size="24" />
      </div>

      <div class="hidden sm:block">
        <p class="text-sm font-bold text-slate-800">
          {{ authStore.user?.fullName || 'کاربر' }}
        </p>

        <div class="mt-1 flex items-center gap-2">
          <span class="h-1.5 w-1.5 rounded-full bg-emerald-500 ring-4 ring-emerald-500/10" />

          <span class="text-xs text-slate-500">
            {{ roleLabel }}
          </span>
        </div>
      </div>
    </div>

    <!-- Left side -->
    <div class="flex items-center gap-3 sm:gap-6">
      <!-- Date -->
      <div
        class="hidden items-center gap-2 rounded-xl border border-slate-200/80 bg-white/70 px-3 py-2 text-slate-500 sm:flex"
      >
        <CalendarDays :size="18" class="shrink-0" />

        <span class="hidden text-xs sm:inline sm:text-sm">
          {{ currentDate }}
        </span>
      </div>

      <!-- Notification -->
      <button
        type="button"
        class="relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-cyan-50 hover:text-cyan-700"
        aria-label="اعلان‌ها"
        @click="goToNotifications"
      >
        <Bell :size="20" />

        <span
          v-if="notificationsStore.unreadCount > 0"
          class="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"
        />
      </button>
    </div>
  </header>
</template>
