<script setup lang="ts">
import { ArrowLeft, FileText, Plane, User } from 'lucide-vue-next';

import ApplicantLayout from '@/layouts/ApplicantLayout.vue';

import { useAuthStore } from '@/stores/auth.store';

const authStore = useAuthStore();
</script>

<template>
  <ApplicantLayout>
    <!-- Welcome -->
    <section
      class="relative mb-8 overflow-hidden rounded-[28px] border border-cyan-200/20 bg-[radial-gradient(circle_at_15%_15%,rgba(34,211,238,0.34),transparent_28%),linear-gradient(120deg,#071b35_0%,#0b3762_56%,#075985_100%)] p-6 text-white shadow-[0_24px_60px_rgba(7,55,98,0.22)] sm:p-8"
    >
      <div class="relative z-10 max-w-2xl">
        <p
          class="mb-3 inline-flex rounded-full border border-cyan-200/20 bg-cyan-300/10 px-3 py-1 text-xs font-medium text-cyan-100"
        >
          پنل کاربری متقاضی
        </p>

        <h1 class="text-2xl font-bold sm:text-3xl">
          خوش آمدید،
          {{ authStore.user?.fullName || 'کاربر' }}
        </h1>

        <p class="mt-4 max-w-xl text-sm leading-7 text-blue-100">
          از طریق این پنل می‌توانید اطلاعات پروفایل خود را تکمیل کنید، پهپادهای خود را مدیریت کرده و
          درخواست‌های مجوز پرواز را ثبت و پیگیری نمایید.
        </p>
      </div>

      <!-- Decorative Drone -->
      <div
        class="pointer-events-none absolute -left-10 -bottom-16 rotate-[-12deg] text-cyan-200 opacity-10"
      >
        <Plane :size="220" />
      </div>
    </section>

    <!-- Quick Actions -->
    <section class="mb-6">
      <div class="mb-4">
        <h2 class="text-xl font-bold tracking-tight text-slate-900">دسترسی سریع</h2>

        <p class="mt-1 text-sm text-slate-500">اقدامات پرکاربرد خود را از این بخش انجام دهید.</p>
      </div>

      <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
        <!-- Profile -->
        <RouterLink
          to="/profile"
          class="group rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.04)] backdrop-blur transition duration-300 hover:-translate-y-1.5 hover:border-cyan-200 hover:shadow-[0_18px_35px_rgba(8,145,178,0.12)]"
        >
          <div class="flex items-start justify-between">
            <div
              class="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-700 ring-1 ring-cyan-100 transition group-hover:bg-cyan-500 group-hover:text-white"
            >
              <User :size="24" />
            </div>

            <ArrowLeft
              :size="19"
              class="text-slate-300 transition group-hover:-translate-x-1 group-hover:text-cyan-600"
            />
          </div>

          <h3 class="mt-5 font-bold text-slate-800">تکمیل پروفایل</h3>

          <p class="mt-2 text-sm leading-6 text-slate-500">
            اطلاعات هویتی و تماس خود را مشاهده و تکمیل کنید.
          </p>
        </RouterLink>

        <!-- Drones -->
        <RouterLink
          to="/drones"
          class="group rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.04)] backdrop-blur transition duration-300 hover:-translate-y-1.5 hover:border-blue-200 hover:shadow-[0_18px_35px_rgba(37,99,235,0.12)]"
        >
          <div class="flex items-start justify-between">
            <div
              class="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 ring-1 ring-blue-100 transition group-hover:bg-blue-600 group-hover:text-white"
            >
              <Plane :size="24" />
            </div>

            <ArrowLeft
              :size="19"
              class="text-slate-300 transition group-hover:-translate-x-1 group-hover:text-indigo-600"
            />
          </div>

          <h3 class="mt-5 font-bold text-slate-800">مدیریت پهپادها</h3>

          <p class="mt-2 text-sm leading-6 text-slate-500">
            پهپادهای ثبت‌شده خود را مشاهده، ویرایش یا ثبت کنید.
          </p>
        </RouterLink>

        <!-- Applications -->
        <RouterLink
          to="/applications"
          class="group rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.04)] backdrop-blur transition duration-300 hover:-translate-y-1.5 hover:border-emerald-200 hover:shadow-[0_18px_35px_rgba(16,185,129,0.12)]"
        >
          <div class="flex items-start justify-between">
            <div
              class="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100 transition group-hover:bg-emerald-500 group-hover:text-white"
            >
              <FileText :size="24" />
            </div>

            <ArrowLeft
              :size="19"
              class="text-slate-300 transition group-hover:-translate-x-1 group-hover:text-emerald-600"
            />
          </div>

          <h3 class="mt-5 font-bold text-slate-800">درخواست‌های من</h3>

          <p class="mt-2 text-sm leading-6 text-slate-500">
            درخواست‌های مجوز پرواز خود را مشاهده و پیگیری کنید.
          </p>
        </RouterLink>
      </div>
    </section>

    <!-- Guide -->
    <section
      class="rounded-[28px] border border-slate-200/80 bg-white/90 p-6 shadow-[0_12px_35px_rgba(15,23,42,0.05)] backdrop-blur"
    >
      <div class="mb-6">
        <h2 class="text-xl font-bold tracking-tight text-slate-900">راهنمای شروع</h2>

        <p class="mt-1 text-sm text-slate-500">
          برای ثبت درخواست مجوز پرواز مراحل زیر را دنبال کنید.
        </p>
      </div>

      <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
        <!-- Step 1 -->
        <div
          class="relative rounded-2xl border border-slate-200/80 bg-slate-50/80 p-5 transition hover:border-cyan-200 hover:bg-cyan-50/40"
        >
          <div
            class="mb-4 flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-600 text-sm font-bold text-white shadow-lg shadow-cyan-600/20"
          >
            ۱
          </div>

          <h3 class="font-bold text-slate-800">تکمیل پروفایل</h3>

          <p class="mt-2 text-sm leading-6 text-slate-500">اطلاعات شخصی و تماس خود را کامل کنید.</p>
        </div>

        <!-- Step 2 -->
        <div
          class="relative rounded-2xl border border-slate-200/80 bg-slate-50/80 p-5 transition hover:border-blue-200 hover:bg-blue-50/40"
        >
          <div
            class="mb-4 flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold text-white shadow-lg shadow-blue-600/20"
          >
            ۲
          </div>

          <h3 class="font-bold text-slate-800">ثبت پهپاد</h3>

          <p class="mt-2 text-sm leading-6 text-slate-500">
            مشخصات پهپاد موردنظر خود را در سامانه ثبت کنید.
          </p>
        </div>

        <!-- Step 3 -->
        <div
          class="relative rounded-2xl border border-slate-200/80 bg-slate-50/80 p-5 transition hover:border-emerald-200 hover:bg-emerald-50/40"
        >
          <div
            class="mb-4 flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-sm font-bold text-white shadow-lg shadow-emerald-600/20"
          >
            ۳
          </div>

          <h3 class="font-bold text-slate-800">ثبت درخواست مجوز</h3>

          <p class="mt-2 text-sm leading-6 text-slate-500">
            اطلاعات پرواز و محدوده پروازی را وارد و درخواست خود را ثبت کنید.
          </p>
        </div>
      </div>
    </section>
  </ApplicantLayout>
</template>
