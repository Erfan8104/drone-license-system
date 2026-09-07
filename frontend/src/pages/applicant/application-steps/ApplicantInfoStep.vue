<script setup lang="ts">
import { computed } from 'vue';
import ApplicationStepHeader from '@/components/application/ApplicationStepHeader.vue';

interface ApplicantInfo {
  fullName: string;
  nationalId: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  postalCode: string;
}

const props = withDefaults(
  defineProps<{
    applicant: Partial<ApplicantInfo>;
    readOnly?: boolean;
  }>(),
  {
    applicant: () => ({}),
    readOnly: false,
  },
);

const emit = defineEmits<{
  (e: 'update:applicant', value: Partial<ApplicantInfo>): void;
}>();

const applicantForm = computed({
  get() {
    return props.applicant;
  },

  set(value: Partial<ApplicantInfo>) {
    emit('update:applicant', value);
  },
});

function updateField(field: keyof ApplicantInfo, value: string) {
  emit('update:applicant', {
    ...props.applicant,
    [field]: value,
  });
}

function displayValue(value?: string) {
  return value?.trim() || '—';
}
</script>

<template>
  <div dir="rtl">
    <ApplicationStepHeader
      :step="1"
      title="اطلاعات متقاضی"
      description="اطلاعات شخصی و تماس خود را بررسی کنید."
    />

    <!-- پیام اطلاعاتی -->
    <div class="mb-6 rounded-xl border border-blue-100 bg-blue-50 px-4 py-4">
      <div class="flex items-start gap-3">
        <div class="mt-0.5 shrink-0 text-blue-600">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            class="h-5 w-5"
          >
            <circle cx="12" cy="12" r="9" />

            <path stroke-linecap="round" d="M12 11v5" />

            <path stroke-linecap="round" d="M12 8h.01" />
          </svg>
        </div>

        <p class="text-sm leading-6 text-blue-800">
          این اطلاعات از پروفایل شما دریافت شده است. در صورت وجود مغایرت، ابتدا پروفایل خود را اصلاح
          کنید.
        </p>
      </div>
    </div>

    <!-- اطلاعات هویتی -->
    <section class="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div class="border-b border-gray-100 bg-gray-50 px-4 py-3.5">
        <h3 class="text-sm font-bold text-gray-800">اطلاعات هویتی</h3>
      </div>

      <div class="grid grid-cols-1 gap-5 p-5 md:grid-cols-2">
        <!-- نام و نام خانوادگی -->
        <div>
          <label for="applicant-full-name" class="mb-2 block text-sm font-medium text-gray-700">
            نام و نام خانوادگی
          </label>

          <input
            id="applicant-full-name"
            :value="applicant.fullName"
            type="text"
            readonly
            class="w-full rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-700 outline-none"
          />
        </div>

        <!-- کد ملی -->
        <div>
          <label for="applicant-national-id" class="mb-2 block text-sm font-medium text-gray-700">
            کد ملی
          </label>

          <input
            id="applicant-national-id"
            :value="applicant.nationalId"
            type="text"
            readonly
            dir="ltr"
            class="w-full rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-700 outline-none"
          />
        </div>

        <!-- شماره تماس -->
        <div>
          <label for="applicant-phone" class="mb-2 block text-sm font-medium text-gray-700">
            شماره تماس
          </label>

          <input
            id="applicant-phone"
            :value="applicant.phone"
            type="tel"
            readonly
            dir="ltr"
            class="w-full rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-700 outline-none"
          />
        </div>

        <!-- ایمیل -->
        <div>
          <label for="applicant-email" class="mb-2 block text-sm font-medium text-gray-700">
            ایمیل
          </label>

          <input
            id="applicant-email"
            :value="applicant.email"
            type="email"
            readonly
            dir="ltr"
            class="w-full rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-700 outline-none"
          />
        </div>
      </div>
    </section>

    <!-- اطلاعات محل سکونت -->
    <section class="mt-5 overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div class="border-b border-gray-100 bg-gray-50 px-4 py-3.5">
        <h3 class="text-sm font-bold text-gray-800">اطلاعات محل سکونت</h3>
      </div>

      <div class="grid grid-cols-1 gap-5 p-5 md:grid-cols-2">
        <!-- شهر -->
        <div>
          <label for="applicant-city" class="mb-2 block text-sm font-medium text-gray-700">
            شهر
          </label>

          <input
            id="applicant-city"
            :value="applicant.city"
            :readonly="readOnly"
            type="text"
            placeholder="مثلاً تهران"
            class="w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-700 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100 read-only:bg-gray-50 read-only:cursor-default"
            @input="updateField('city', ($event.target as HTMLInputElement).value)"
          />
        </div>

        <!-- کد پستی -->
        <div>
          <label for="applicant-postal-code" class="mb-2 block text-sm font-medium text-gray-700">
            کد پستی
          </label>

          <input
            id="applicant-postal-code"
            :value="applicant.postalCode"
            :readonly="readOnly"
            type="text"
            inputmode="numeric"
            dir="ltr"
            placeholder="۱۰ رقمی"
            class="w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-700 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100 read-only:bg-gray-50"
            @input="updateField('postalCode', ($event.target as HTMLInputElement).value)"
          />
        </div>

        <!-- آدرس -->
        <div class="md:col-span-2">
          <label for="applicant-address" class="mb-2 block text-sm font-medium text-gray-700">
            آدرس
          </label>

          <textarea
            id="applicant-address"
            :value="applicant.address"
            :readonly="readOnly"
            rows="3"
            placeholder="آدرس کامل محل سکونت"
            class="w-full resize-none rounded-lg border border-gray-200 bg-white px-3.5 py-2.5 text-sm leading-6 text-gray-700 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100 read-only:bg-gray-50"
            @input="updateField('address', ($event.target as HTMLTextAreaElement).value)"
          ></textarea>
        </div>
      </div>
    </section>

    <!-- خلاصه در حالت فقط خواندنی -->
    <div v-if="readOnly" class="mt-5 rounded-xl border border-gray-200 bg-gray-50 p-4">
      <div class="flex items-start gap-3">
        <div class="mt-0.5 text-gray-500">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            class="h-5 w-5"
          >
            <rect x="5" y="11" width="14" height="9" rx="2" />

            <path stroke-linecap="round" d="M8 11V8a4 4 0 018 0v3" />
          </svg>
        </div>

        <div>
          <p class="text-sm font-semibold text-gray-700">اطلاعات متقاضی قابل ویرایش نیست</p>

          <p class="mt-1 text-xs leading-5 text-gray-500">
            برای تغییر اطلاعات هویتی یا تماس، از بخش پروفایل کاربری اقدام کنید.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
