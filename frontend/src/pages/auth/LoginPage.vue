<script setup lang="ts">
import { useAuthStore } from '@/stores/auth.store';
import { Eye, EyeOff, LogIn } from 'lucide-vue-next';
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const authStore = useAuthStore();

const form = reactive({
  email: '',
  password: '',
});

const submitting = ref(false);
const errorMessage = ref('');
const showPassword = ref(false);

async function handleSubmit() {
  errorMessage.value = '';
  submitting.value = true;
  try {
    await authStore.login({ email: form.email, password: form.password });
    if (authStore.role === 'COMPANY') router.push('/company/dashboard');
    else if (authStore.role === 'ADMIN') router.push('/admin/dashboard');
    else router.push('/');
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.error?.message ?? 'ورود ناموفق بود.';
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 px-4">
    <div class="w-full max-w-sm bg-white rounded-xl shadow p-8">
      <div class="flex flex-col items-center mb-6">
        <div class="bg-primary-500/10 text-primary-600 rounded-full p-3 mb-3">
          <LogIn :size="28" />
        </div>
        <h1 class="text-xl font-bold">ورود به سامانه</h1>
        <p class="text-sm text-gray-500 mt-1">سامانه مدیریت و صدور مجوز پهپاد</p>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div>
          <label class="block text-sm mb-1 text-gray-600">ایمیل</label>
          <input
            v-model="form.email"
            type="email"
            required
            class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="example@email.com"
          />
        </div>

        <div>
          <label class="block text-sm mb-1 text-gray-600">رمز عبور</label>
          <div class="relative">
            <input
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              required
              class="w-full rounded-lg border border-gray-300 px-3 py-2 pl-10 focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="••••••••"
            />
            <button
              type="button"
              class="absolute left-0 top-0 flex h-full w-10 items-center justify-center text-gray-500 hover:text-gray-700"
              :aria-label="showPassword ? 'مخفی کردن رمز عبور' : 'نمایش رمز عبور'"
              :title="showPassword ? 'مخفی کردن رمز عبور' : 'نمایش رمز عبور'"
              @click="showPassword = !showPassword"
            >
              <EyeOff v-if="showPassword" :size="18" />
              <Eye v-else :size="18" />
            </button>
          </div>
        </div>

        <p v-if="errorMessage" class="text-sm text-red-600">{{ errorMessage }}</p>

        <button
          type="submit"
          :disabled="submitting"
          class="w-full bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white rounded-lg py-2 font-medium transition"
        >
          {{ submitting ? 'در حال ورود...' : 'ورود' }}
        </button>
      </form>

      <p class="text-sm text-gray-500 text-center mt-5">
        حساب کاربری ندارید؟
        <RouterLink to="/register" class="text-primary-600 font-medium">ثبت‌نام</RouterLink>
      </p>
    </div>
  </div>
</template>
