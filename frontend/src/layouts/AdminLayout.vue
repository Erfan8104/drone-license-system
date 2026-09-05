<script setup lang="ts">
import { useAuthStore } from '@/stores/auth.store';
import { Building2, ClipboardList, LayoutDashboard, LogOut, ShieldCheck } from 'lucide-vue-next';
import { useRouter } from 'vue-router';

const authStore = useAuthStore();
const router = useRouter();

function handleLogout() {
  authStore.logout();
  router.push('/login');
}

const navItems = [
  { to: '/admin/dashboard', label: 'داشبورد', icon: LayoutDashboard },
  { to: '/admin/companies', label: 'شرکت‌ها', icon: Building2 },
  { to: '/admin/applications', label: 'درخواست‌ها', icon: ClipboardList },
];
</script>

<template>
  <div class="min-h-screen bg-gray-50 flex flex-col sm:flex-row">
    <!-- Sidebar -->
    <aside class="sm:w-60 bg-white border-b sm:border-b-0 sm:border-l border-gray-200 flex flex-col">
      <div class="h-16 flex items-center gap-2 px-4 text-primary-700 font-bold border-b border-gray-100">
        <ShieldCheck :size="22" />
        <span>پنل مدیریت</span>
      </div>

      <nav class="flex sm:flex-col gap-1 p-2 overflow-x-auto sm:overflow-visible">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100 hover:text-primary-700 transition whitespace-nowrap"
          active-class="bg-primary-50 text-primary-700 font-medium"
        >
          <component :is="item.icon" :size="18" />
          {{ item.label }}
        </RouterLink>
      </nav>

      <div class="mt-auto p-4 border-t border-gray-100 hidden sm:block">
        <p class="text-sm font-medium text-gray-800">{{ authStore.user?.fullName }}</p>
        <p class="text-xs text-gray-400 mb-3">{{ authStore.user?.email }}</p>
        <button
          @click="handleLogout"
          class="flex items-center gap-1 text-sm text-gray-500 hover:text-red-600 transition"
        >
          <LogOut :size="16" />
          خروج
        </button>
      </div>
    </aside>

    <div class="flex-1">
      <header class="sm:hidden bg-white border-b border-gray-200 h-14 flex items-center justify-between px-4">
        <span class="text-sm text-gray-500">{{ authStore.user?.fullName }}</span>
        <button @click="handleLogout" class="text-gray-500 hover:text-red-600 transition">
          <LogOut :size="18" />
        </button>
      </header>

      <main class="max-w-5xl mx-auto px-4 py-8">
        <slot />
      </main>
    </div>
  </div>
</template>
