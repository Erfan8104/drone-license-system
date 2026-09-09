<script setup lang="ts">
import { useAuthStore } from '@/stores/auth.store';
import { Building2, Eye, EyeOff, ShieldCheck } from 'lucide-vue-next';
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import droneImage from '@/assets/drone.png';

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
const showPassword = ref(false);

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

    errorMessage.value =
      Array.isArray(details) && details.length
        ? details.map((d: any) => d.message).join(' | ')
        : (err?.response?.data?.error?.message ?? 'ثبت‌نام شرکت ناموفق بود.');
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <div dir="rtl" class="min-h-screen bg-slate-100 flex items-center justify-center p-4 sm:p-6">
    <div
      class="w-full max-w-7xl overflow-hidden rounded-3xl bg-white shadow-2xl shadow-slate-300/40"
    >
      <div class="grid lg:grid-cols-2">
        <!-- فرم شرکت -->
        <section class="order-1 bg-white px-6 py-10 sm:px-10 lg:px-12">
          <div class="mx-auto w-full max-w-xl">
            <div class="mb-7 text-center">
              <div
                class="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700"
              >
                <Building2 :size="27" />
              </div>

              <h1 class="text-2xl font-bold text-slate-900">ثبت‌نام شرکت</h1>

              <p class="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                اطلاعات شرکت و کاربر مسئول را وارد کنید. حساب شرکت پس از بررسی مدیر سیستم فعال خواهد
                شد.
              </p>
            </div>

            <form @submit.prevent="handleSubmit" class="space-y-5">
              <!-- User -->
              <div class="border-b border-slate-100 pb-2 text-sm font-bold text-slate-700">
                اطلاعات کاربر مسئول
              </div>

              <div class="grid gap-4 sm:grid-cols-2">
                <div>
                  <label class="mb-2 block text-sm font-medium text-slate-700">
                    نام و نام‌خانوادگی
                  </label>

                  <input
                    v-model="form.fullName"
                    type="text"
                    required
                    class="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>

                <div>
                  <label class="mb-2 block text-sm font-medium text-slate-700">
                    شماره تماس
                    <span class="font-normal text-slate-400"> (اختیاری) </span>
                  </label>

                  <input
                    v-model="form.phone"
                    type="tel"
                    dir="ltr"
                    class="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>
              </div>

              <div>
                <label class="mb-2 block text-sm font-medium text-slate-700"> ایمیل ورود </label>

                <input
                  v-model="form.email"
                  type="email"
                  required
                  dir="ltr"
                  autocomplete="email"
                  class="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              <div>
                <label class="mb-2 block text-sm font-medium text-slate-700"> رمز عبور </label>

                <div class="relative">
                  <input
                    v-model="form.password"
                    :type="showPassword ? 'text' : 'password'"
                    required
                    minlength="8"
                    dir="ltr"
                    autocomplete="new-password"
                    placeholder="حداقل ۸ کاراکتر"
                    class="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 pl-12 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                  />

                  <button
                    type="button"
                    class="absolute left-0 top-0 flex h-11 w-12 items-center justify-center text-slate-400 hover:text-slate-700"
                    @click="showPassword = !showPassword"
                  >
                    <EyeOff v-if="showPassword" :size="18" />
                    <Eye v-else :size="18" />
                  </button>
                </div>
              </div>

              <!-- Company -->
              <div class="border-b border-slate-100 pb-2 pt-3 text-sm font-bold text-slate-700">
                اطلاعات شرکت
              </div>

              <div>
                <label class="mb-2 block text-sm font-medium text-slate-700"> نام شرکت </label>

                <input
                  v-model="form.companyName"
                  type="text"
                  required
                  class="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              <div class="grid gap-4 sm:grid-cols-2">
                <div>
                  <label class="mb-2 block text-sm font-medium text-slate-700">
                    شماره ثبت شرکت
                  </label>

                  <input
                    v-model="form.registrationNumber"
                    type="text"
                    required
                    dir="ltr"
                    class="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>

                <div>
                  <label class="mb-2 block text-sm font-medium text-slate-700">
                    شناسه ملی شرکت
                  </label>

                  <input
                    v-model="form.nationalId"
                    type="text"
                    required
                    dir="ltr"
                    class="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>
              </div>

              <div class="grid gap-4 sm:grid-cols-2">
                <div>
                  <label class="mb-2 block text-sm font-medium text-slate-700">
                    تلفن شرکت
                    <span class="font-normal text-slate-400"> (اختیاری) </span>
                  </label>

                  <input
                    v-model="form.companyPhone"
                    type="tel"
                    dir="ltr"
                    class="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>

                <div>
                  <label class="mb-2 block text-sm font-medium text-slate-700">
                    ایمیل شرکت
                    <span class="font-normal text-slate-400"> (اختیاری) </span>
                  </label>

                  <input
                    v-model="form.companyEmail"
                    type="email"
                    dir="ltr"
                    class="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>
              </div>

              <div>
                <label class="mb-2 block text-sm font-medium text-slate-700">
                  آدرس
                  <span class="font-normal text-slate-400"> (اختیاری) </span>
                </label>

                <input
                  v-model="form.address"
                  type="text"
                  class="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              <div>
                <label class="mb-2 block text-sm font-medium text-slate-700">
                  توضیحات
                  <span class="font-normal text-slate-400"> (اختیاری) </span>
                </label>

                <textarea
                  v-model="form.description"
                  rows="3"
                  class="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                ></textarea>
              </div>

              <div
                v-if="errorMessage"
                class="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm leading-6 text-red-600"
              >
                {{ errorMessage }}
              </div>

              <div
                v-if="successMessage"
                class="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-600"
              >
                {{ successMessage }}
              </div>

              <button
                type="submit"
                :disabled="submitting"
                class="flex h-12 w-full items-center justify-center rounded-xl bg-blue-700 text-sm font-semibold text-white shadow-lg shadow-blue-700/20 transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {{ submitting ? 'در حال ثبت‌نام...' : 'ثبت‌نام شرکت' }}
              </button>
            </form>

            <p class="mt-6 text-center text-sm text-slate-500">
              قبلاً ثبت‌نام کرده‌اید؟
              <RouterLink to="/login" class="mr-1 font-semibold text-blue-700">
                ورود به سامانه
              </RouterLink>
            </p>

            <div class="mt-5 flex items-center justify-center gap-2 text-xs text-slate-400">
              <ShieldCheck :size="16" />
              اطلاعات شرکت با امنیت کامل نگهداری می‌شود
            </div>
          </div>
        </section>

        <!-- تصویر -->
        <section
          class="order-2 relative hidden min-h-[850px] overflow-hidden bg-slate-950 lg:block"
        >
          <img
            :src="droneImage"
            alt="سامانه مدیریت و صدور مجوز پهپاد"
            class="absolute inset-0 h-full w-full object-cover opacity-80"
          />

          <div
            class="absolute inset-0 bg-gradient-to-t from-blue-950 via-blue-950/50 to-blue-950/10"
          ></div>

          <div
            class="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-blue-500/20 blur-3xl"
          ></div>

          <div class="relative z-10 flex h-full flex-col justify-between p-10 text-white xl:p-14">
            <div>
              <div
                class="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs backdrop-blur-md"
              >
                <span class="h-2 w-2 rounded-full bg-emerald-400"></span>
                پنل شرکت‌ها
              </div>

              <h2 class="max-w-lg text-3xl font-bold leading-[1.5] xl:text-4xl">
                مدیریت حرفه‌ای
                <span class="text-cyan-300">عملیات پروازی</span>
              </h2>

              <p class="mt-5 max-w-md text-sm leading-7 text-blue-100/80">
                شرکت‌های مجاز می‌توانند درخواست‌های ارجاع‌شده را بررسی کرده و محدوده‌های خدمات خود
                را مدیریت کنند.
              </p>
            </div>

            <div class="space-y-3">
              <div class="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-md">
                <div class="flex items-center gap-3">
                  <div
                    class="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-cyan-300"
                  >
                    ✓
                  </div>

                  <div>
                    <p class="text-sm font-semibold">بررسی و مدیریت درخواست‌ها</p>

                    <p class="mt-1 text-xs text-blue-100/60">فرآیند متمرکز و قابل پیگیری</p>
                  </div>
                </div>
              </div>

              <div class="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-md">
                <div class="flex items-center gap-3">
                  <div
                    class="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-cyan-300"
                  >
                    ⌖
                  </div>

                  <div>
                    <p class="text-sm font-semibold">مدیریت محدوده‌های خدمات</p>

                    <p class="mt-1 text-xs text-blue-100/60">کنترل مناطق تحت پوشش شرکت</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>
