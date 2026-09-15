<script setup lang="ts">
import ApplicantLayout from '@/layouts/ApplicantLayout.vue';
import { FileText, HelpCircle, Phone, Plane, ShieldCheck } from 'lucide-vue-next';
import { ref } from 'vue';

interface FaqItem {
  question: string;
  answer: string;
}

const faqItems = ref<FaqItem[]>([
  {
    question: 'چگونه پهپاد خود را ثبت کنم؟',
    answer:
      'از منوی «پهپادهای من» گزینه‌ی افزودن پهپاد جدید را انتخاب کرده و اطلاعات دستگاه شامل شماره سریال، مدل و سازنده را وارد کنید. تصاویر برچسب سریال و ملخ نیز باید بارگذاری شود.',
  },
  {
    question: 'مراحل ثبت درخواست مجوز پرواز چیست؟',
    answer:
      'پس از ثبت پهپاد، از بخش «درخواست‌های من» یک درخواست جدید ایجاد کنید. نوع فعالیت، تاریخ و ساعت پرواز، محدوده‌ی پروازی روی نقشه و مدارک لازم را در مراحل مختلف تکمیل کرده و در پایان درخواست را ارسال کنید.',
  },
  {
    question: 'وضعیت درخواست من چه زمانی تغییر می‌کند؟',
    answer:
      'پس از ارسال، درخواست به شرکت‌های واجد شرایط در محدوده‌ی جغرافیایی مربوطه ارسال می‌شود. وضعیت درخواست از داشبورد و لیست «درخواست‌های من» قابل پیگیری است.',
  },
  {
    question: 'در صورت رد یا نیاز به اصلاح درخواست چه باید کرد؟',
    answer:
      'در صورت رد یا نیاز به اصلاح، دلیل آن در جزئیات درخواست نمایش داده می‌شود. می‌توانید اطلاعات را اصلاح و درخواست را مجدداً ارسال کنید.',
  },
]);

const openIndex = ref<number | null>(0);

function toggle(index: number) {
  openIndex.value = openIndex.value === index ? null : index;
}
</script>

<template>
  <ApplicantLayout>
    <div class="mx-auto max-w-3xl space-y-6">
      <div class="rounded-xl bg-white p-6 shadow">
        <div class="flex items-center gap-3">
          <div
            class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600"
          >
            <HelpCircle :size="22" />
          </div>
          <div>
            <h1 class="text-lg font-bold text-gray-800">راهنمای استفاده از سامانه</h1>
            <p class="mt-1 text-sm text-gray-500">
              پاسخ سوالات متداول درباره ثبت پهپاد، درخواست مجوز پرواز و پیگیری وضعیت
            </p>
          </div>
        </div>
      </div>

      <!-- مراحل کلی -->
      <div class="rounded-xl bg-white p-6 shadow">
        <h2 class="mb-4 text-sm font-semibold text-gray-700">مسیر کلی دریافت مجوز</h2>

        <div class="grid gap-4 sm:grid-cols-3">
          <div class="rounded-lg border border-gray-100 p-4 text-center">
            <Plane class="mx-auto mb-2 text-primary-600" :size="24" />
            <p class="text-sm font-medium text-gray-700">۱. ثبت پهپاد</p>
            <p class="mt-1 text-xs text-gray-500">اطلاعات و تصاویر دستگاه</p>
          </div>

          <div class="rounded-lg border border-gray-100 p-4 text-center">
            <FileText class="mx-auto mb-2 text-primary-600" :size="24" />
            <p class="text-sm font-medium text-gray-700">۲. ثبت درخواست</p>
            <p class="mt-1 text-xs text-gray-500">محدوده پرواز و مدارک</p>
          </div>

          <div class="rounded-lg border border-gray-100 p-4 text-center">
            <ShieldCheck class="mx-auto mb-2 text-primary-600" :size="24" />
            <p class="text-sm font-medium text-gray-700">۳. صدور مجوز</p>
            <p class="mt-1 text-xs text-gray-500">پس از بررسی و تایید</p>
          </div>
        </div>
      </div>

      <!-- سوالات متداول -->
      <div class="rounded-xl bg-white p-6 shadow">
        <h2 class="mb-4 text-sm font-semibold text-gray-700">سوالات متداول</h2>

        <div class="space-y-2">
          <div
            v-for="(item, index) in faqItems"
            :key="index"
            class="rounded-lg border border-gray-100"
          >
            <button
              type="button"
              class="flex w-full items-center justify-between px-4 py-3 text-right text-sm font-medium text-gray-700"
              @click="toggle(index)"
            >
              <span>{{ item.question }}</span>
              <span class="text-gray-400">{{ openIndex === index ? '−' : '+' }}</span>
            </button>

            <div v-if="openIndex === index" class="border-t border-gray-100 px-4 py-3">
              <p class="text-sm leading-6 text-gray-600">{{ item.answer }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- تماس با پشتیبانی -->
      <div class="rounded-xl bg-white p-6 shadow">
        <h2 class="mb-3 text-sm font-semibold text-gray-700">تماس با پشتیبانی</h2>

        <div class="flex items-center gap-3 text-sm text-gray-600">
          <Phone :size="18" class="text-primary-600" />
          <span>در صورت نیاز به راهنمایی بیشتر، شنبه تا پنجشنبه با شماره</span>
          <span dir="ltr" class="font-bold text-gray-800">۰۲۱-۴۱۱۲۴</span>
          <span>تماس بگیرید.</span>
        </div>
      </div>
    </div>
  </ApplicantLayout>
</template>
