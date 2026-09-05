<script setup lang="ts">
import { useAuthStore } from '@/stores/auth.store';
import { LogOut, Plane, User } from 'lucide-vue-next';
import { useRouter } from 'vue-router';

const authStore = useAuthStore();
const router = useRouter();

function handleLogout() {
  authStore.logout();
  router.push('/login');
}
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <header class="bg-white border-b border-gray-200">
      <div class="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        <div class="flex items-center gap-6">
          <RouterLink to="/" class="flex items-center gap-2 text-primary-700 font-bold">
            <Plane :size="22" />
            <span>سامانه مجوز پهپاد</span>
          </RouterLink>
          <nav class="hidden sm:flex items-center gap-4 text-sm text-gray-500">
            <RouterLink to="/drones" class="hover:text-primary-600 transition">پهپادهای من</RouterLink>
            <RouterLink to="/applications" class="hover:text-primary-600 transition">درخواست‌های من</RouterLink>
            <RouterLink to="/profile" class="hover:text-primary-600 transition">پروفایل</RouterLink>
          </nav>
        </div>

        <div class="flex items-center gap-4">
          <div class="text-sm text-left hidden sm:block">
            <p class="font-medium text-gray-800">{{ authStore.user?.fullName }}</p>
            <p class="text-gray-400">{{ authStore.user?.email }}</p>
          </div>
          <RouterLink to="/profile" class="text-gray-500 hover:text-primary-600 transition sm:hidden" title="پروفایل">
            <User :size="20" />
          </RouterLink>
          <button
            @click="handleLogout"
            class="text-gray-500 hover:text-red-600 transition"
            title="خروج"
          >
            <LogOut :size="20" />
          </button>
        </div>
      </div>
    </header>

    <main class="max-w-5xl mx-auto px-4 py-8">
      <slot />
    </main>
  </div>
</template>
