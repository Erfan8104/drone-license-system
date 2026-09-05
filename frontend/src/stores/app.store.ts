import { defineStore } from 'pinia';
import { ref } from 'vue';
import api from '@/services/api';

// Phase 1: یک Store نمونه فقط برای تست اتصال به Backend.
// Storeهای واقعی (auth, drones, applications, ...) از فاز 2 به بعد اضافه می‌شوند.
export const useAppStore = defineStore('app', () => {
  const backendStatus = ref<'unknown' | 'ok' | 'error'>('unknown');

  async function checkBackendHealth() {
    try {
      const res = await api.get('/health');
      backendStatus.value = res.data?.success ? 'ok' : 'error';
    } catch {
      backendStatus.value = 'error';
    }
  }

  return { backendStatus, checkBackendHealth };
});
