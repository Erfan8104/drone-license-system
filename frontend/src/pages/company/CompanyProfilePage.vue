<script setup lang="ts">
import CompanyLayout from '@/layouts/CompanyLayout.vue';
import { useCompanyStore } from '@/stores/company.store';
import { COMPANY_STATUS_LABELS } from '@/types/company';
import { onMounted, reactive, ref, watch } from 'vue';

const companyStore = useCompanyStore();

const form = reactive({
  name: '',
  phone: '',
  email: '',
  address: '',
  description: '',
});

const loading = ref(true);
const saving = ref(false);
const errorMessage = ref('');
const successMessage = ref('');

onMounted(async () => {
  await companyStore.fetchProfile();
  loading.value = false;
});

watch(
  () => companyStore.profile,
  (profile) => {
    if (!profile) return;
    form.name = profile.name;
    form.phone = profile.phone ?? '';
    form.email = profile.email ?? '';
    form.address = profile.address ?? '';
    form.description = profile.description ?? '';
  },
  { immediate: true },
);

async function handleSubmit() {
  errorMessage.value = '';
  successMessage.value = '';
  saving.value = true;
  try {
    await companyStore.updateProfile({
      name: form.name,
      phone: form.phone || undefined,
      email: form.email || undefined,
      address: form.address || undefined,
      description: form.description || undefined,
    });
    successMessage.value = 'اطلاعات شرکت با موفقیت به‌روزرسانی شد.';
  } catch (err: any) {
    const details = err?.response?.data?.error?.details;
    errorMessage.value = Array.isArray(details) && details.length
      ? details.map((d: any) => d.message).join(' | ')
      : (err?.response?.data?.error?.message ?? 'به‌روزرسانی اطلاعات با خطا مواجه شد.');
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <CompanyLayout>
    <div class="max-w-xl mx-auto">
      <h1 class="text-xl font-bold text-gray-800 mb-6">پروفایل شرکت</h1>

      <div v-if="loading" class="text-gray-500 text-sm">در حال بارگذاری...</div>

      <div v-else class="bg-white rounded-xl shadow p-6">
        <div class="mb-4 text-sm text-gray-500">
          وضعیت شرکت:
          <span class="font-medium text-gray-700">
            {{ companyStore.profile ? COMPANY_STATUS_LABELS[companyStore.profile.status] : '—' }}
          </span>
        </div>

        <div class="mb-4 text-xs text-gray-400 grid grid-cols-2 gap-2">
          <span>شماره ثبت: {{ companyStore.profile?.registrationNumber }}</span>
          <span>شناسه ملی: {{ companyStore.profile?.nationalId }}</span>
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-4">
          <div>
            <label class="block text-sm mb-1 text-gray-600">نام شرکت</label>
            <input
              v-model="form.name"
              type="text"
              required
              class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm mb-1 text-gray-600">تلفن</label>
              <input
                v-model="form.phone"
                type="tel"
                class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label class="block text-sm mb-1 text-gray-600">ایمیل</label>
              <input
                v-model="form.email"
                type="email"
                class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          <div>
            <label class="block text-sm mb-1 text-gray-600">آدرس</label>
            <input
              v-model="form.address"
              type="text"
              class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div>
            <label class="block text-sm mb-1 text-gray-600">توضیحات</label>
            <textarea
              v-model="form.description"
              rows="3"
              class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            ></textarea>
          </div>

          <p v-if="errorMessage" class="text-sm text-red-600">{{ errorMessage }}</p>
          <p v-if="successMessage" class="text-sm text-green-600">{{ successMessage }}</p>

          <button
            type="submit"
            :disabled="saving"
            class="bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white rounded-lg px-4 py-2 text-sm font-medium transition"
          >
            {{ saving ? 'در حال ذخیره...' : 'ذخیره تغییرات' }}
          </button>
        </form>
      </div>
    </div>
  </CompanyLayout>
</template>
