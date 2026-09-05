<script setup lang="ts">
import { useAuthStore } from '@/stores/auth.store';
import { Building2 } from 'lucide-vue-next';
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const authStore = useAuthStore();

const form = reactive({
  fullName: '',
  email: '',
  phone: '',
  password: '',
  companyName: '',
  registrationNumber: '',
  nationalId: '',
  companyPhone: '',
  companyEmail: '',
  address: '',
  description: '',
});

const submitting = ref(false);
const errorMessage = ref('');
const successMessage = ref('');

async function handleSubmit() {
  errorMessage.value = '';
  successMessage.value = '';
  submitting.value = true;
  try {
    await authStore.registerCompany({
      fullName: form.fullName,
      email: form.email,
      phone: form.phone || undefined,
      password: form.password,
      companyName: form.companyName,
      registrationNumber: form.registrationNumber,
      nationalId: form.nationalId,
      companyPhone: form.companyPhone || undefined,
      companyEmail: form.companyEmail || undefined,
      address: form.address || undefined,
      description: form.description || undefined,
    });
    router.push('/company/dashboard');
  } catch (err: any) {
    const details = err?.response?.data?.error?.details;
    errorMessage.value = Array.isArray(details) && details.length
      ? details.map((d: any) => d.message).join(' | ')
      : (err?.response?.data?.error?.message ?? 'ثبت‌نام شرکت ناموفق بود.');
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-10">
    <div class="w-full max-w-lg bg-white rounded-xl shadow p-8">
      <div class="flex flex-col items-center mb-6">
        <div class="bg-primary-500/10 text-primary-600 rounded-full p-3 mb-3">
          <Building2 :size="28" />
        </div>
        <h1 class="text-xl font-bold">ثبت‌نام شرکت</h1>
        <p class="text-sm text-gray-500 mt-1 text-center">
          پس از ثبت‌نام، حساب شرکت تا زمان تأیید مدیر سیستم در وضعیت «در انتظار تأیید» خواهد بود.
        </p>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div class="border-b border-gray-100 pb-1 text-sm font-medium text-gray-500">
          اطلاعات کاربر مسئول
        </div>

        <div class="grid grid-cols-2 gap-4">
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
            <label class="block text-sm mb-1 text-gray-600">شماره تماس (اختیاری)</label>
            <input
              v-model="form.phone"
              type="tel"
              class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        <div>
          <label class="block text-sm mb-1 text-gray-600">ایمیل ورود</label>
          <input
            v-model="form.email"
            type="email"
            required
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

        <div class="border-b border-gray-100 pb-1 pt-2 text-sm font-medium text-gray-500">
          اطلاعات شرکت
        </div>

        <div>
          <label class="block text-sm mb-1 text-gray-600">نام شرکت</label>
          <input
            v-model="form.companyName"
            type="text"
            required
            class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm mb-1 text-gray-600">شماره ثبت شرکت</label>
            <input
              v-model="form.registrationNumber"
              type="text"
              required
              class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label class="block text-sm mb-1 text-gray-600">شناسه ملی شرکت</label>
            <input
              v-model="form.nationalId"
              type="text"
              required
              class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm mb-1 text-gray-600">تلفن شرکت (اختیاری)</label>
            <input
              v-model="form.companyPhone"
              type="tel"
              class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label class="block text-sm mb-1 text-gray-600">ایمیل شرکت (اختیاری)</label>
            <input
              v-model="form.companyEmail"
              type="email"
              class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        <div>
          <label class="block text-sm mb-1 text-gray-600">آدرس (اختیاری)</label>
          <input
            v-model="form.address"
            type="text"
            class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div>
          <label class="block text-sm mb-1 text-gray-600">توضیحات (اختیاری)</label>
          <textarea
            v-model="form.description"
            rows="2"
            class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
          ></textarea>
        </div>

        <p v-if="errorMessage" class="text-sm text-red-600">{{ errorMessage }}</p>
        <p v-if="successMessage" class="text-sm text-green-600">{{ successMessage }}</p>

        <button
          type="submit"
          :disabled="submitting"
          class="w-full bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white rounded-lg py-2 font-medium transition"
        >
          {{ submitting ? 'در حال ثبت‌نام...' : 'ثبت‌نام شرکت' }}
        </button>
      </form>

      <p class="text-sm text-gray-500 text-center mt-5">
        قبلاً ثبت‌نام کرده‌اید؟
        <RouterLink to="/login" class="text-primary-600 font-medium">ورود</RouterLink>
      </p>
    </div>
  </div>
</template>
