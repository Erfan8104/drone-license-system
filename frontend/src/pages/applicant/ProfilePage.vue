<script setup lang="ts">
import ApplicantLayout from '@/layouts/ApplicantLayout.vue';
import * as usersService from '@/services/users.service';
import { onMounted, reactive, ref } from 'vue';

const form = reactive({
  nationalId: '',
  address: '',
  city: '',
  postalCode: '',
});

const loading = ref(true);
const submitting = ref(false);
const errorMessage = ref('');
const successMessage = ref('');

onMounted(async () => {
  try {
    const data = await usersService.getMyProfile();
    if (data.profile) {
      form.nationalId = data.profile.nationalId ?? '';
      form.address = data.profile.address ?? '';
      form.city = data.profile.city ?? '';
      form.postalCode = data.profile.postalCode ?? '';
    }
  } finally {
    loading.value = false;
  }
});

async function handleSubmit() {
  errorMessage.value = '';
  successMessage.value = '';
  submitting.value = true;
  try {
    await usersService.updateMyProfile({ ...form });
    successMessage.value = 'پروفایل با موفقیت به‌روزرسانی شد.';
  } catch (err: any) {
    const details = err?.response?.data?.error?.details;
    errorMessage.value = Array.isArray(details) && details.length
      ? details.map((d: any) => d.message).join(' | ')
      : (err?.response?.data?.error?.message ?? 'به‌روزرسانی پروفایل با خطا مواجه شد.');
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <ApplicantLayout>
    <div class="max-w-lg mx-auto bg-white rounded-xl shadow p-6">
      <h1 class="text-lg font-bold text-gray-800 mb-5">تکمیل پروفایل متقاضی</h1>

      <div v-if="loading" class="text-center text-gray-400 py-8">در حال بارگذاری...</div>

      <form v-else @submit.prevent="handleSubmit" class="space-y-4">
        <div>
          <label class="block text-sm mb-1 text-gray-600">کد ملی</label>
          <input
            v-model="form.nationalId"
            type="text"
            maxlength="10"
            class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div>
          <label class="block text-sm mb-1 text-gray-600">شهر</label>
          <input
            v-model="form.city"
            type="text"
            class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div>
          <label class="block text-sm mb-1 text-gray-600">آدرس</label>
          <textarea
            v-model="form.address"
            rows="3"
            class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
          ></textarea>
        </div>

        <div>
          <label class="block text-sm mb-1 text-gray-600">کد پستی</label>
          <input
            v-model="form.postalCode"
            type="text"
            maxlength="10"
            class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <p v-if="errorMessage" class="text-sm text-red-600">{{ errorMessage }}</p>
        <p v-if="successMessage" class="text-sm text-green-600">{{ successMessage }}</p>

        <button
          type="submit"
          :disabled="submitting"
          class="w-full bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white rounded-lg py-2 font-medium transition"
        >
          {{ submitting ? 'در حال ذخیره...' : 'ذخیره تغییرات' }}
        </button>
      </form>
    </div>
  </ApplicantLayout>
</template>
