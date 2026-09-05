import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import * as authService from '@/services/auth.service';
import { TOKEN_STORAGE_KEY } from '@/services/api';
import type { User } from '@/types/user';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const token = ref<string | null>(localStorage.getItem(TOKEN_STORAGE_KEY));
  const loading = ref(false);
  const error = ref<string | null>(null);

  const isAuthenticated = computed(() => !!token.value);
  const role = computed(() => user.value?.role ?? null);

  function setSession(newUser: User, newToken: string) {
    user.value = newUser;
    token.value = newToken;
    localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
  }

  function clearSession() {
    user.value = null;
    token.value = null;
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }

  async function register(payload: authService.RegisterPayload) {
    loading.value = true;
    error.value = null;
    try {
      const result = await authService.register(payload);
      setSession(result.user, result.token);
    } catch (err: any) {
      error.value = err?.response?.data?.error?.message ?? 'خطا در ثبت‌نام';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  // Phase 5.5: ثبت‌نام شرکت
  async function registerCompany(payload: authService.RegisterCompanyPayload) {
    loading.value = true;
    error.value = null;
    try {
      const result = await authService.registerCompany(payload);
      setSession(result.user, result.token);
    } catch (err: any) {
      error.value = err?.response?.data?.error?.message ?? 'خطا در ثبت‌نام شرکت';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function login(payload: authService.LoginPayload) {
    loading.value = true;
    error.value = null;
    try {
      const result = await authService.login(payload);
      setSession(result.user, result.token);
    } catch (err: any) {
      error.value = err?.response?.data?.error?.message ?? 'خطا در ورود';
      throw err;
    } finally {
      loading.value = false;
    }
  }

  function logout() {
    clearSession();
  }

  async function fetchCurrentUser() {
    if (!token.value) return;
    try {
      user.value = await authService.fetchMe();
    } catch {
      // توکن نامعتبر/منقضی شده → خروج از سیستم
      clearSession();
    }
  }

  return {
    user,
    token,
    loading,
    error,
    isAuthenticated,
    role,
    register,
    registerCompany,
    login,
    logout,
    fetchCurrentUser,
  };
});
