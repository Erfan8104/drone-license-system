<script setup lang="ts">
import { useAuthStore } from '@/stores/auth.store';
import { Eye, EyeOff, LogIn, ShieldCheck } from 'lucide-vue-next';
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import droneImage from '@/assets/drone.png';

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
    await authStore.login({
      email: form.email,
      password: form.password,
    });

    if (authStore.role === 'COMPANY') {
      router.push('/company/dashboard');
    } else if (authStore.role === 'ADMIN') {
      router.push('/admin/dashboard');
    } else {
      router.push('/');
    }
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.error?.message ?? 'ورود ناموفق بود.';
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
        <!-- فرم ورود -->
        <section
          class="order-1 flex items-center justify-center bg-white px-6 py-10 sm:px-10 lg:px-14"
        >
          <div class="w-full max-w-md">
            <!-- Header -->
            <div class="mb-8 text-center">
              <div
                class="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700"
              >
                <LogIn :size="27" />
              </div>

              <h1 class="text-2xl font-bold tracking-tight text-slate-900">ورود به سامانه</h1>

              <p class="mt-2 text-sm leading-6 text-slate-500">
                برای ادامه، وارد حساب کاربری خود شوید
              </p>
            </div>

            <!-- Form -->
            <form @submit.prevent="handleSubmit" class="space-y-5">
              <!-- Email -->
              <div>
                <label for="email" class="mb-2 block text-sm font-medium text-slate-700">
                  ایمیل
                </label>

                <input
                  id="email"
                  v-model="form.email"
                  type="email"
                  required
                  autocomplete="email"
                  dir="ltr"
                  class="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                  placeholder="example@email.com"
                />
              </div>

              <!-- Password -->
              <div>
                <div class="mb-2 flex items-center justify-between">
                  <label for="password" class="block text-sm font-medium text-slate-700">
                    رمز عبور
                  </label>
                </div>

                <div class="relative">
                  <input
                    id="password"
                    v-model="form.password"
                    :type="showPassword ? 'text' : 'password'"
                    required
                    autocomplete="current-password"
                    dir="ltr"
                    class="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 pl-12 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                    placeholder="••••••••"
                  />

                  <button
                    type="button"
                    class="absolute left-0 top-0 flex h-12 w-12 items-center justify-center text-slate-400 transition hover:text-slate-700"
                    :aria-label="showPassword ? 'مخفی کردن رمز عبور' : 'نمایش رمز عبور'"
                    @click="showPassword = !showPassword"
                  >
                    <EyeOff v-if="showPassword" :size="19" />
                    <Eye v-else :size="19" />
                  </button>
                </div>
              </div>

              <!-- Error -->
              <div
                v-if="errorMessage"
                class="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm leading-6 text-red-600"
              >
                {{ errorMessage }}
              </div>

              <!-- Submit -->
              <button
                type="submit"
                :disabled="submitting"
                class="flex h-12 w-full items-center justify-center rounded-xl bg-blue-700 px-4 text-sm font-semibold text-white shadow-lg shadow-blue-700/20 transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {{ submitting ? 'در حال ورود...' : 'ورود به سامانه' }}
              </button>
            </form>

            <!-- Register -->
            <div class="mt-7 text-center text-sm text-slate-500">
              حساب کاربری ندارید؟
              <RouterLink
                to="/register"
                class="mr-1 font-semibold text-blue-700 hover:text-blue-800"
              >
                ثبت‌نام کنید
              </RouterLink>
            </div>

            <!-- Security -->
            <div class="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
              <ShieldCheck :size="16" />
              <span>اطلاعات شما با امنیت کامل محافظت می‌شود</span>
            </div>
          </div>
        </section>

        <!-- تصویر -->
        <section class="order-2 relative hidden overflow-hidden bg-slate-950 lg:block">
          <!-- Background -->
          <div
            class="absolute inset-0 bg-gradient-to-br from-blue-950 via-blue-900 to-slate-950"
          ></div>

          <!-- Decorative glow -->
          <div
            class="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl"
          ></div>

          <div
            class="absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl"
          ></div>

          <!-- Image -->
          <img
            :src="droneImage"
            alt="سامانه مدیریت و صدور مجوز پهپاد"
            class="absolute inset-0 h-full w-full object-cover opacity-85"
          />

          <!-- Overlay -->
          <div
            class="absolute inset-0 bg-gradient-to-t from-blue-950 via-blue-950/40 to-blue-950/10"
          ></div>

          <!-- Content -->
          <div class="relative z-10 flex h-full flex-col justify-between p-10 text-white xl:p-14">
            <div>
              <div
                class="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-medium backdrop-blur-md"
              >
                <span
                  class="h-2 w-2 rounded-full bg-emerald-400 shadow-lg shadow-emerald-400/50"
                ></span>
                سامانه هوشمند مدیریت پهپاد
              </div>

              <h2 class="max-w-lg text-3xl font-bold leading-[1.5] xl:text-4xl">
                مدیریت و صدور مجوز
                <span class="text-cyan-300">پرواز پهپادها</span>
              </h2>

              <p class="mt-5 max-w-md text-sm leading-7 text-blue-100/80">
                سامانه‌ای یکپارچه برای ثبت پهپاد، مدیریت درخواست‌های پرواز، تعیین محدوده پروازی و
                بررسی مجوزها.
              </p>
            </div>

            <!-- Feature cards -->
            <div class="grid grid-cols-3 gap-3">
              <div class="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-md">
                <div class="mb-2 text-cyan-300">✓</div>
                <p class="text-xs font-semibold">امن و مطمئن</p>
                <p class="mt-1 text-[10px] text-blue-100/60">حفاظت از اطلاعات</p>
              </div>

              <div class="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-md">
                <div class="mb-2 text-cyan-300">⌖</div>
                <p class="text-xs font-semibold">محدوده پرواز</p>
                <p class="mt-1 text-[10px] text-blue-100/60">مدیریت مناطق</p>
              </div>

              <div class="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-md">
                <div class="mb-2 text-cyan-300">✓</div>
                <p class="text-xs font-semibold">مجوز هوشمند</p>
                <p class="mt-1 text-[10px] text-blue-100/60">فرآیند یکپارچه</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>
