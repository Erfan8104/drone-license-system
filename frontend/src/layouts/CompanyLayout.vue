<script setup lang="ts">
import { useAuthStore } from '@/stores/auth.store';
import { useCompanyStore } from '@/stores/company.store';
import {
  Bell,
  Building2,
  FileStack,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  MapPinned,
  Menu,
  PlaneTakeoff,
  X,
} from 'lucide-vue-next';
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const authStore = useAuthStore();
const companyStore = useCompanyStore();
const router = useRouter();
const route = useRoute();

const mobileMenuOpen = ref(false);

onMounted(() => {
  if (!companyStore.stats.total && !companyStore.loading) {
    companyStore.fetchDashboardStats();
  }
  if (!companyStore.profile) {
    companyStore.fetchProfile();
  }
});

const todayLabel = computed(() => {
  try {
    return new Date().toLocaleDateString('fa-IR', {
      weekday: 'long',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  } catch {
    return '';
  }
});

const navItems: Array<{
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  badge?: () => number;
}> = [
  {
    to: '/company/dashboard',
    label: 'داشبورد',
    icon: LayoutDashboard,
  },
  {
    to: '/company/applications',
    label: 'درخواست‌ها',
    icon: FileStack,
    badge: () => companyStore.stats.pending,
  },
  {
    to: '/company/service-areas',
    label: 'محدوده‌های فعالیت',
    icon: MapPinned,
  },
  {
    to: '/company/profile',
    label: 'پروفایل شرکت',
    icon: Building2,
  },
];

function isActive(path: string) {
  return route.path === path || route.path.startsWith(path + '/');
}

function handleLogout() {
  authStore.logout();
  router.push('/login');
}

function closeMobile() {
  mobileMenuOpen.value = false;
}
</script>

<template>
  <div class="min-h-screen bg-slate-100 flex" dir="rtl">
    <!-- ===== سایدبار دسکتاپ ===== -->
    <aside class="hidden lg:flex w-64 shrink-0 flex-col bg-slate-900 text-slate-200">
      <!-- برند -->
      <div class="px-5 pt-6 pb-4 border-b border-slate-700/80">
        <div class="flex items-center gap-3">
          <div
            class="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center text-white shrink-0"
          >
            <PlaneTakeoff :size="22" />
          </div>
          <div class="min-w-0">
            <p class="font-bold text-white text-sm leading-tight truncate">سامانه مدیریت</p>
            <p class="text-[11px] text-slate-400 truncate">و صدور مجوز پهپاد</p>
          </div>
        </div>
      </div>

      <!-- کاربر / شرکت -->
      <div class="px-5 py-4 border-b border-slate-700/80">
        <div class="flex items-center gap-3">
          <div
            class="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-white font-bold text-sm shrink-0"
          >
            {{ (authStore.user?.fullName || 'ش').charAt(0) }}
          </div>
          <div class="min-w-0">
            <p class="text-sm font-medium text-white truncate">
              {{ companyStore.profile?.name || authStore.user?.fullName || 'شرکت' }}
            </p>
            <p class="text-[11px] text-emerald-400 flex items-center gap-1">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
              شرکت
            </p>
          </div>
        </div>
      </div>

      <!-- منوی اصلی -->
      <nav class="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <p class="px-3 mb-2 text-[11px] font-medium text-slate-500 uppercase tracking-wide">
          منوی اصلی
        </p>
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition"
          :class="
            isActive(item.to)
              ? 'bg-primary-600 text-white shadow-md shadow-primary-900/30'
              : 'text-slate-300 hover:bg-slate-800 hover:text-white'
          "
        >
          <component :is="item.icon" :size="18" class="shrink-0" />
          <span class="flex-1">{{ item.label }}</span>
          <span
            v-if="item.badge && item.badge() > 0"
            class="min-w-[1.25rem] h-5 px-1.5 rounded-full bg-blue-500 text-white text-[11px] font-bold flex items-center justify-center"
          >
            {{ item.badge() > 99 ? '99+' : item.badge() }}
          </span>
        </RouterLink>
      </nav>

      <!-- پایین سایدبار -->
      <div class="px-3 py-4 border-t border-slate-700/80 space-y-1">
        <div class="px-3 py-3 rounded-lg bg-slate-800/80 text-xs text-slate-400">
          <div class="flex items-center gap-2 text-slate-300 mb-1">
            <HelpCircle :size="14" />
            <span class="font-medium">مرکز پشتیبانی</span>
          </div>
          <p>شنبه تا پنجشنبه</p>
          <p class="text-primary-400 mt-0.5" dir="ltr">۰۲۱-۴۱۱۱۲۴</p>
        </div>
        <button
          type="button"
          class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-300 hover:bg-red-500/10 hover:text-red-400 transition"
          @click="handleLogout"
        >
          <LogOut :size="18" />
          خروج از حساب
        </button>
      </div>
    </aside>

    <!-- ===== سایدبار موبایل (drawer) ===== -->
    <div v-if="mobileMenuOpen" class="fixed inset-0 z-40 lg:hidden">
      <div class="absolute inset-0 bg-black/50" @click="closeMobile" />
      <aside
        class="absolute top-0 bottom-0 right-0 w-72 max-w-[85vw] bg-slate-900 text-slate-200 flex flex-col shadow-2xl"
      >
        <div class="px-4 pt-4 pb-3 flex items-center justify-between border-b border-slate-700">
          <div class="flex items-center gap-2">
            <PlaneTakeoff :size="20" class="text-primary-400" />
            <span class="font-bold text-white text-sm">پنل شرکت</span>
          </div>
          <button type="button" class="p-1 text-slate-400 hover:text-white" @click="closeMobile">
            <X :size="20" />
          </button>
        </div>

        <div class="px-4 py-3 border-b border-slate-700">
          <p class="text-sm font-medium text-white truncate">
            {{ companyStore.profile?.name || authStore.user?.fullName }}
          </p>
          <p class="text-[11px] text-emerald-400">شرکت</p>
        </div>

        <nav class="flex-1 px-2 py-3 space-y-1 overflow-y-auto">
          <RouterLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition"
            :class="
              isActive(item.to) ? 'bg-primary-600 text-white' : 'text-slate-300 hover:bg-slate-800'
            "
            @click="closeMobile"
          >
            <component :is="item.icon" :size="18" />
            <span class="flex-1">{{ item.label }}</span>
            <span
              v-if="item.badge && item.badge() > 0"
              class="min-w-[1.25rem] h-5 px-1.5 rounded-full bg-blue-500 text-white text-[11px] font-bold flex items-center justify-center"
            >
              {{ item.badge() > 99 ? '99+' : item.badge() }}
            </span>
          </RouterLink>
        </nav>

        <div class="p-3 border-t border-slate-700">
          <button
            type="button"
            class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-300 hover:text-red-400 transition"
            @click="handleLogout"
          >
            <LogOut :size="18" />
            خروج از حساب
          </button>
        </div>
      </aside>
    </div>

    <!-- ===== ستون اصلی ===== -->
    <div class="flex-1 flex flex-col min-w-0">
      <!-- هدر -->
      <header
        class="sticky top-0 z-30 h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 lg:px-6"
      >
        <div class="flex items-center gap-3">
          <button
            type="button"
            class="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100"
            @click="mobileMenuOpen = true"
          >
            <Menu :size="20" />
          </button>
          <div class="flex items-center gap-2 text-sm text-slate-500">
            <span class="hidden sm:inline">{{ todayLabel }}</span>
          </div>
        </div>

        <div class="flex items-center gap-3">
          <button
            type="button"
            class="relative p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition"
            title="اعلان‌ها"
          >
            <Bell :size="18" />
            <span
              v-if="companyStore.stats.pending > 0"
              class="absolute top-1.5 left-1.5 w-2 h-2 rounded-full bg-blue-500"
            />
          </button>

          <div class="flex items-center gap-2 pl-1">
            <div class="text-left hidden sm:block">
              <p class="text-sm font-medium text-slate-800 leading-tight">
                {{ authStore.user?.fullName }}
              </p>
              <p class="text-[11px] text-slate-400">شرکت</p>
            </div>
            <div
              class="w-9 h-9 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-sm"
            >
              {{ (authStore.user?.fullName || 'ش').charAt(0) }}
            </div>
          </div>
        </div>
      </header>

      <!-- محتوا -->
      <main class="flex-1 p-4 lg:p-6 overflow-auto">
        <div class="max-w-6xl mx-auto">
          <slot />
        </div>
      </main>
    </div>
  </div>
</template>
