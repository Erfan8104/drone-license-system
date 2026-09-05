<script setup lang="ts">
import { useAuthStore } from '@/stores/auth.store';
import { UserPlus } from 'lucide-vue-next';
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const authStore = useAuthStore();

const form = reactive({
  fullName: '',
  email: '',
  phone: '',
  password: '',
});

const submitting = ref(false);
const errorMessage = ref('');

async function handleSubmit() {
  errorMessage.value = '';
  submitting.value = true;
  try {
    await authStore.register({
      fullName: form.fullName,
      email: form.email,
      phone: form.phone || undefined,
      password: form.password,
    });
    router.push('/');
  } catch (err: any) {
    const details = err?.response?.data?.error?.details;
    errorMessage.value =
      Array.isArray(details) && details.length
        ? details.map((d: any) => d.message).join(' | ')
        : (err?.response?.data?.error?.message ?? 'ثبت‌نام ناموفق بود.');
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-10">
    <div class="w-full max-w-sm bg-white rounded-xl shadow p-8">
      <div class="flex flex-col items-center mb-6">
        <div class="bg-primary-500/10 text-primary-600 rounded-full p-3 mb-3">
          <UserPlus :size="28" />
        </div>
        <h1 class="text-xl font-bold">ثبت‌نام متقاضی</h1>
        <p class="text-sm text-gray-500 mt-1">سامانه مدیریت و صدور مجوز پهپاد</p>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div>
          <label class="block text-sm mb-1 text-gray-600">نام و نام‌خانوادگی</label>
          <input
            v-model="form.fullName"
            type="text"
            required
            class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div>
          <label class="block text-sm mb-1 text-gray-600">ایمیل</label>
          <input
            v-model="form.email"
            type="email"
            required
            class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div>
          <label class="block text-sm mb-1 text-gray-600">شماره تماس</label>
          <input
            v-model="form.phone"
            type="tel"
            required
            pattern="^09\d{9}$"
            placeholder="09xxxxxxxxx"
            class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div>
          <label class="block text-sm mb-1 text-gray-600">رمز عبور</label>
          <input
            v-model="form.password"
            type="password"
            required
            minlength="8"
            class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="حداقل ۸ کاراکتر"
          />
        </div>

        <p v-if="errorMessage" class="text-sm text-red-600">{{ errorMessage }}</p>

        <button
          type="submit"
          :disabled="submitting"
          class="w-full bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white rounded-lg py-2 font-medium transition"
        >
          {{ submitting ? 'در حال ثبت‌نام...' : 'ثبت‌نام' }}
        </button>
      </form>

      <p class="text-sm text-gray-500 text-center mt-5">
        قبلاً ثبت‌نام کرده‌اید؟
        <RouterLink to="/login" class="text-primary-600 font-medium">ورود</RouterLink>
      </p>
      <p class="text-sm text-gray-500 text-center mt-2">
        نماینده یک شرکت هستید؟
        <RouterLink to="/register/company" class="text-primary-600 font-medium">
          ثبت‌نام شرکت
        </RouterLink>
      </p>
    </div>
  </div>
</template>
