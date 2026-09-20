<script setup lang="ts">
import {
  Bell,
  ChevronLeft,
  FileCheck,
  FileText,
  HelpCircle,
  Home,
  Plane,
  User,
  Users,
  X,
} from 'lucide-vue-next';

import { computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { useAuthStore } from '@/stores/auth.store';
import { useNotificationsStore } from '@/stores/notification.store';

defineProps<{
  open: boolean;
}>();

const emit = defineEmits<{
  close: [];
}>();

const router = useRouter();
const route = useRoute();

const authStore = useAuthStore();
const notificationsStore = useNotificationsStore();

onMounted(() => {
  notificationsStore.fetchUnreadCount();
});

const userName = computed(() => {
  return authStore.user?.fullName || 'کاربر';
});

const userRole = computed(() => {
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

const menuItems = computed(() => [
  {
    title: 'داشبورد',
    icon: Home,
    to: '/',
  },
  {
    title: 'تکمیل پروفایل',
    icon: User,
    to: '/profile',
  },
  {
    title: 'پهپادهای من',
    icon: Plane,
    to: '/drones',
  },
  {
    title: 'همکاران من',
    icon: Users,
    to: '/friends',
  },
  {
    title: 'درخواست‌های من',
    icon: FileText,
    to: '/applications',
  },
  ...(authStore.role === 'APPLICANT'
    ? [
        {
          title: 'مجوزهای تاییدشده',
          icon: FileCheck,
          to: '/approved-licenses',
        },
      ]
    : []),
]);

function isActive(path: string) {
  if (path === '/') {
    return route.path === '/';
  }

  return route.path.startsWith(path);
}

function navigate(to: string) {
  router.push(to);
  emit('close');
}

function logout() {
  authStore.logout();
  emit('close');
  router.push('/login');
}
</script>

<template>
  <aside
    class="fixed right-0 top-0 z-50 flex h-screen w-72 flex-col overflow-hidden bg-[#071b35] text-white shadow-2xl shadow-slate-950/20 transition-transform duration-300 lg:translate-x-0"
    :class="open ? 'translate-x-0' : 'translate-x-full'"
  >
    <!-- Header / Logo -->
    <div
      class="relative flex min-h-[112px] items-center justify-center border-b border-white/10 bg-gradient-to-br from-[#0b3157] to-[#071b35] px-5"
    >
      <!-- Mobile Close -->
      <button
        type="button"
        class="absolute left-4 top-4 rounded-lg p-1.5 text-blue-200 transition hover:bg-white/10 lg:hidden"
        aria-label="بستن منو"
        @click="emit('close')"
      >
        <X :size="20" />
      </button>

      <div class="flex items-center gap-3">
        <div
          class="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-cyan-200/20 bg-cyan-300/10 p-2 shadow-lg shadow-cyan-950/20"
        >
          <img
            src="@/assets/drone.png"
            alt="سامانه مجوز پهپاد"
            class="h-full w-full object-contain"
          />
        </div>

        <div>
          <h1 class="text-sm font-bold leading-6">سامانه مدیریت</h1>

          <p class="text-sm font-bold leading-6">و صدور مجوز پهپاد</p>

          <p class="mt-1 text-[10px] text-blue-200">سامانه خدمات الکترونیکی</p>
        </div>
      </div>
    </div>

    <!-- User -->
    <div class="border-b border-white/10 px-5 py-5">
      <div class="flex items-center gap-3">
        <div
          class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/10"
        >
          <User :size="22" />
        </div>

        <div class="min-w-0">
          <p class="truncate text-sm font-bold">
            {{ userName }}
          </p>

          <div class="mt-1 flex items-center gap-1.5">
            <span class="h-1.5 w-1.5 rounded-full bg-emerald-400" />

            <span class="text-xs text-blue-200">
              {{ userRole }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 overflow-y-auto px-3 py-5">
      <p class="mb-3 px-3 text-[11px] font-medium text-blue-300">منوی اصلی</p>

      <div class="space-y-1">
        <button
          v-for="item in menuItems"
          :key="item.to"
          type="button"
          class="group flex w-full items-center gap-3 rounded-xl px-4 py-3 text-right text-sm font-medium transition-all duration-200"
          :class="
            isActive(item.to)
              ? 'bg-gradient-to-l from-cyan-500 to-blue-600 text-white shadow-lg shadow-blue-950/30'
              : 'text-blue-100 hover:bg-white/10 hover:text-white'
          "
          @click="navigate(item.to)"
        >
          <component :is="item.icon" :size="20" class="shrink-0" />

          <span class="flex-1">
            {{ item.title }}
          </span>

          <ChevronLeft v-if="isActive(item.to)" :size="16" class="text-blue-100" />
        </button>
      </div>

      <!-- Other -->
      <div class="mt-8">
        <p class="mb-3 px-3 text-[11px] font-medium text-blue-300">خدمات</p>

        <div class="space-y-1">
          <!-- Notifications -->
          <button
            type="button"
            class="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm transition"
            :class="
              isActive('/notifications')
                ? 'bg-gradient-to-l from-cyan-500 to-blue-600 text-white shadow-lg shadow-blue-950/30'
                : 'text-blue-100 hover:bg-white/10 hover:text-white'
            "
            @click="navigate('/notifications')"
          >
            <Bell :size="20" />

            <span>اعلان‌ها</span>

            <span
              v-if="notificationsStore.unreadCount > 0"
              class="mr-auto rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold"
            >
              {{ notificationsStore.unreadCount > 99 ? '۹۹+' : notificationsStore.unreadCount }}
            </span>
          </button>

          <!-- Help -->
          <button
            type="button"
            class="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm transition"
            :class="
              isActive('/help')
                ? 'bg-gradient-to-l from-cyan-500 to-blue-600 text-white shadow-lg shadow-blue-950/30'
                : 'text-blue-100 hover:bg-white/10 hover:text-white'
            "
            @click="navigate('/help')"
          >
            <HelpCircle :size="20" />

            <span>راهنما</span>
          </button>
        </div>
      </div>
    </nav>

    <!-- Support -->
    <div class="px-3 pb-3">
      <div
        class="rounded-2xl border border-cyan-200/10 bg-gradient-to-br from-cyan-400/10 to-white/5 p-4"
      >
        <div class="flex items-center gap-3">
          <div
            class="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-300"
          >
            <HelpCircle :size="19" />
          </div>

          <button
            type="button"
            class="text-right transition hover:opacity-80"
            @click="navigate('/help')"
          >
            <p class="text-xs font-bold">مرکز پشتیبانی</p>

            <p class="mt-1 text-[10px] text-blue-300">شنبه تا پنجشنبه</p>
          </button>
        </div>

        <p class="mt-3 text-sm font-bold tracking-wide">۰۲۱-۴۱۱۲۴</p>
      </div>
    </div>

    <!-- Logout -->
    <div class="border-t border-white/10 px-3 py-3">
      <button
        type="button"
        class="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-200 transition hover:bg-red-500/10 hover:text-red-100"
        @click="logout"
      >
        <LogOut :size="20" />

        <span> خروج از حساب </span>
      </button>
    </div>
  </aside>
</template>
