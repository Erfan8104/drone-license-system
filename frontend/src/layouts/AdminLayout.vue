<script setup lang="ts">
import { useAuthStore } from '@/stores/auth.store';
import {
  Building2,
  ClipboardList,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Plane,
  ShieldCheck,
  Users,
  X,
} from 'lucide-vue-next';
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';

const authStore = useAuthStore();
const router = useRouter();
const sidebarOpen = ref(false);

const pageTitle = computed(() => {
  const currentPath = router.currentRoute.value.path;
  if (currentPath.includes('/companies')) return 'مدیریت شرکت‌ها';
  if (currentPath.includes('/applications')) return 'مدیریت درخواست‌ها';
  if (currentPath.includes('/users')) return 'مدیریت کاربران';
  if (currentPath.includes('/drones')) return 'مدیریت پهپادها';
  if (currentPath.includes('/audit-log')) return 'گزارش رویدادها';
  return 'داشبورد مدیریت';
});

function handleLogout() {
  authStore.logout();
  router.push('/login');
}

function closeSidebar() {
  sidebarOpen.value = false;
}

const navItems = [
  { to: '/admin/dashboard', label: 'داشبورد', icon: LayoutDashboard },
  { to: '/admin/companies', label: 'شرکت‌ها', icon: Building2 },
  { to: '/admin/applications', label: 'درخواست‌ها', icon: ClipboardList },
  { to: '/admin/users', label: 'کاربران', icon: Users },
  { to: '/admin/drones', label: 'پهپادها', icon: Plane },
  { to: '/admin/audit-log', label: 'گزارش رویدادها', icon: History },
];
</script>

<template>
  <div class="min-h-screen bg-[#f4f7fb] text-slate-800" dir="rtl">
    <Transition name="fade">
      <div
        v-if="sidebarOpen"
        class="fixed inset-0 z-40 bg-slate-950/45 backdrop-blur-sm lg:hidden"
        @click="closeSidebar"
      />
    </Transition>

    <aside
      class="fixed inset-y-0 right-0 z-50 flex w-[276px] -translate-x-full flex-col bg-[#0d1b2a] text-white shadow-2xl transition-transform duration-300 lg:translate-x-0"
      :class="sidebarOpen ? 'translate-x-0' : ''"
    >
      <div class="flex h-24 items-center justify-between border-b border-white/10 px-6">
        <div class="flex items-center gap-3">
          <span
            class="grid h-11 w-11 place-items-center rounded-2xl bg-cyan-400 text-[#0d1b2a] shadow-lg shadow-cyan-400/20"
          >
            <ShieldCheck :size="23" stroke-width="2.5" />
          </span>
          <div>
            <p class="text-[15px] font-bold tracking-tight">سامانه پرواز</p>
            <p class="mt-0.5 text-[11px] text-slate-400">مرکز کنترل مدیریت</p>
          </div>
        </div>
        <button class="text-slate-400 lg:hidden" aria-label="بستن منو" @click="closeSidebar">
          <X :size="20" />
        </button>
      </div>

      <div class="px-6 pt-8 text-[10px] font-bold tracking-[0.18em] text-slate-500">
        ناوبری اصلی
      </div>
      <nav class="flex flex-col gap-1.5 px-4 pt-3">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="group flex items-center gap-3 rounded-xl px-4 py-3 text-[13px] font-medium text-slate-400 transition hover:bg-white/10 hover:text-white"
          active-class="bg-cyan-400 !text-[#0d1b2a] shadow-lg shadow-cyan-400/10"
          @click="closeSidebar"
        >
          <component :is="item.icon" :size="18" stroke-width="2" />
          {{ item.label }}
        </RouterLink>
      </nav>

      <div class="mt-auto border-t border-white/10 p-5">
        <div class="mb-4 flex items-center gap-3">
          <div
            class="grid h-10 w-10 place-items-center rounded-full bg-cyan-400/15 text-sm font-bold text-cyan-300"
          >
            {{ authStore.user?.fullName?.slice(0, 1) || 'م' }}
          </div>
          <div class="min-w-0">
            <p class="truncate text-sm font-bold text-white">{{ authStore.user?.fullName }}</p>
            <p class="truncate text-[11px] text-slate-500">{{ authStore.user?.email }}</p>
          </div>
        </div>
        <button
          @click="handleLogout"
          class="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-400 transition hover:bg-rose-400/10 hover:text-rose-300"
        >
          <LogOut :size="16" />
          خروج
        </button>
      </div>
    </aside>

    <div class="min-h-screen lg:mr-[276px]">
      <header
        class="sticky top-0 z-30 border-b border-slate-200/80 bg-[#f4f7fb]/90 backdrop-blur-xl"
      >
        <div class="flex h-[88px] items-center justify-between px-5 sm:px-8">
          <div class="flex items-center gap-4">
            <button
              class="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm lg:hidden"
              aria-label="باز کردن منو"
              @click="sidebarOpen = true"
            >
              <Menu :size="20" />
            </button>
            <div>
              <p class="text-[11px] font-bold tracking-[0.16em] text-cyan-600">ADMIN CONSOLE</p>
              <h1 class="mt-1 text-lg font-bold text-slate-900">{{ pageTitle }}</h1>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <div class="hidden text-left sm:block">
              <p class="text-xs font-bold text-slate-700">
                امروز، {{ new Date().toLocaleDateString('fa-IR') }}
              </p>
              <p class="mt-1 text-[11px] text-slate-400">سامانه در وضعیت پایدار است</p>
            </div>
            <div
              class="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-sm"
            >
              <ShieldCheck :size="18" />
            </div>
          </div>
        </div>
      </header>

      <main class="mx-auto max-w-[1500px] px-5 py-7 sm:px-8 sm:py-9">
        <slot />
      </main>
    </div>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
