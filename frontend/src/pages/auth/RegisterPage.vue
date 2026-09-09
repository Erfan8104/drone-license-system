<script setup lang="ts">
import { useAuthStore } from '@/stores/auth.store';
import { Eye, EyeOff, UserPlus, ShieldCheck } from 'lucide-vue-next';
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
});

const submitting = ref(false);
const errorMessage = ref('');
const showPassword = ref(false);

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
  <div dir="rtl" class="min-h-screen bg-slate-100 flex items-center justify-center p-4 sm:p-6">
    <div
      class="w-full max-w-6xl overflow-hidden rounded-3xl bg-white shadow-2xl shadow-slate-300/40"
    >
      <div class="grid min-h-[680px] lg:grid-cols-2">
        <!-- فرم -->
        <section
          class="order-1 flex items-center justify-center bg-white px-6 py-10 sm:px-10 lg:px-14"
        >
          <div class="w-full max-w-md">
            <div class="mb-8 text-center">
              <div
                class="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700"
              >
                <UserPlus :size="27" />
              </div>

              <h1 class="text-2xl font-bold text-slate-900">ثبت‌نام متقاضی</h1>

              <p class="mt-2 text-sm leading-6 text-slate-500">
                برای استفاده از خدمات سامانه، حساب کاربری خود را ایجاد کنید
              </p>
            </div>

            <form @submit.prevent="handleSubmit" class="space-y-5">
              <div>
                <label class="mb-2 block text-sm font-medium text-slate-700">
                  نام و نام‌خانوادگی
                </label>

                <input
                  v-model="form.fullName"
                  type="text"
                  required
                  autocomplete="name"
                  class="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                  placeholder="نام و نام‌خانوادگی"
                />
              </div>

              <div>
                <label class="mb-2 block text-sm font-medium text-slate-700"> ایمیل </label>

                <input
                  v-model="form.email"
                  type="email"
                  required
                  autocomplete="email"
                  dir="ltr"
                  class="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                  placeholder="example@email.com"
                />
              </div>

              <div>
                <label class="mb-2 block text-sm font-medium text-slate-700"> شماره تماس </label>

                <input
                  v-model="form.phone"
                  type="tel"
                  required
                  pattern="^09\d{9}$"
                  autocomplete="tel"
                  dir="ltr"
                  placeholder="09xxxxxxxxx"
                  class="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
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
                    autocomplete="new-password"
                    dir="ltr"
                    placeholder="حداقل ۸ کاراکتر"
                    class="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 pl-12 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                  />

                  <button
                    type="button"
                    class="absolute left-0 top-0 flex h-12 w-12 items-center justify-center text-slate-400 hover:text-slate-700"
                    @click="showPassword = !showPassword"
                  >
                    <EyeOff v-if="showPassword" :size="19" />
                    <Eye v-else :size="19" />
                  </button>
                </div>
              </div>

              <div
                v-if="errorMessage"
                class="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm leading-6 text-red-600"
              >
                {{ errorMessage }}
              </div>

              <button
                type="submit"
                :disabled="submitting"
                class="flex h-12 w-full items-center justify-center rounded-xl bg-blue-700 text-sm font-semibold text-white shadow-lg shadow-blue-700/20 transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {{ submitting ? 'در حال ثبت‌نام...' : 'ایجاد حساب کاربری' }}
              </button>
            </form>

            <p class="mt-7 text-center text-sm text-slate-500">
              قبلاً ثبت‌نام کرده‌اید؟
              <RouterLink to="/login" class="mr-1 font-semibold text-blue-700">
                ورود به سامانه
              </RouterLink>
            </p>

            <p class="mt-3 text-center text-sm text-slate-500">
              نماینده یک شرکت هستید؟
              <RouterLink to="/register/company" class="mr-1 font-semibold text-blue-700">
                ثبت‌نام شرکت
              </RouterLink>
            </p>

            <div class="mt-7 flex items-center justify-center gap-2 text-xs text-slate-400">
              <ShieldCheck :size="16" />
              اطلاعات شما با امنیت کامل محافظت می‌شود
            </div>
          </div>
        </section>

        <!-- تصویر -->
        <section class="order-2 relative hidden overflow-hidden bg-slate-950 lg:block">
          <div
            class="absolute inset-0 bg-gradient-to-br from-blue-950 via-blue-900 to-slate-950"
          ></div>

          <div
            class="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl"
          ></div>

          <img
            :src="droneImage"
            alt="مدیریت مجوز پرواز پهپاد"
            class="absolute inset-0 h-full w-full object-cover opacity-85"
          />

          <div
            class="absolute inset-0 bg-gradient-to-t from-blue-950 via-blue-950/40 to-blue-950/10"
          ></div>

          <div class="relative z-10 flex h-full flex-col justify-between p-10 text-white xl:p-14">
            <div>
              <div
                class="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs backdrop-blur-md"
              >
                <span class="h-2 w-2 rounded-full bg-emerald-400"></span>
                ثبت‌نام در سامانه
              </div>

              <h2 class="max-w-lg text-3xl font-bold leading-[1.5] xl:text-4xl">
                یک قدم تا
                <span class="text-cyan-300">مدیریت قانونی پرواز</span>
              </h2>

              <p class="mt-5 max-w-md text-sm leading-7 text-blue-100/80">
                پهپاد خود را ثبت کنید، درخواست مجوز پرواز ایجاد کنید و محدوده پروازی مورد نظر خود را
                مدیریت کنید.
              </p>
            </div>

            <div class="grid grid-cols-3 gap-3">
              <div class="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-md">
                <div class="mb-2 text-cyan-300">01</div>
                <p class="text-xs font-semibold">ثبت حساب</p>
              </div>

              <div class="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-md">
                <div class="mb-2 text-cyan-300">02</div>
                <p class="text-xs font-semibold">ثبت پهپاد</p>
              </div>

              <div class="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-md">
                <div class="mb-2 text-cyan-300">03</div>
                <p class="text-xs font-semibold">درخواست مجوز</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>
