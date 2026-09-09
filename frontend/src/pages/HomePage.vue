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
      class="relative mb-6 overflow-hidden rounded-2xl bg-gradient-to-l from-[#06264a] to-[#0d4d8f] p-6 text-white shadow-sm sm:p-8"
    >
      <div class="relative z-10 max-w-2xl">
        <p class="mb-2 text-sm text-blue-200">پنل کاربری متقاضی</p>

        <h1 class="text-2xl font-bold sm:text-3xl">
          خوش آمدید،
          {{ authStore.user?.fullName || 'کاربر' }}
        </h1>

        <p class="mt-3 text-sm leading-7 text-blue-100">
          از طریق این پنل می‌توانید اطلاعات پروفایل خود را تکمیل کنید، پهپادهای خود را مدیریت کرده و
          درخواست‌های مجوز پرواز را ثبت و پیگیری نمایید.
        </p>
      </div>

      <!-- Decorative Drone -->
      <div class="pointer-events-none absolute -left-10 -bottom-16 opacity-10">
        <Plane :size="220" />
      </div>
    </section>

    <!-- Quick Actions -->
    <section class="mb-6">
      <div class="mb-4">
        <h2 class="text-lg font-bold text-slate-800">دسترسی سریع</h2>

        <p class="mt-1 text-sm text-slate-500">اقدامات پرکاربرد خود را از این بخش انجام دهید.</p>
      </div>

      <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
        <!-- Profile -->
        <RouterLink
          to="/profile"
          class="group rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
        >
          <div class="flex items-start justify-between">
            <div
              class="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600"
            >
              <User :size="24" />
            </div>

            <ArrowLeft
              :size="19"
              class="text-slate-300 transition group-hover:-translate-x-1 group-hover:text-blue-600"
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
          class="group rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
        >
          <div class="flex items-start justify-between">
            <div
              class="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"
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
          class="group rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
        >
          <div class="flex items-start justify-between">
            <div
              class="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"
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
    <section class="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
      <div class="mb-6">
        <h2 class="text-lg font-bold text-slate-800">راهنمای شروع</h2>

        <p class="mt-1 text-sm text-slate-500">
          برای ثبت درخواست مجوز پرواز مراحل زیر را دنبال کنید.
        </p>
      </div>

      <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
        <!-- Step 1 -->
        <div class="relative rounded-xl border border-slate-100 bg-slate-50 p-5">
          <div
            class="mb-4 flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white"
          >
            ۱
          </div>

          <h3 class="font-bold text-slate-800">تکمیل پروفایل</h3>

          <p class="mt-2 text-sm leading-6 text-slate-500">اطلاعات شخصی و تماس خود را کامل کنید.</p>
        </div>

        <!-- Step 2 -->
        <div class="relative rounded-xl border border-slate-100 bg-slate-50 p-5">
          <div
            class="mb-4 flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white"
          >
            ۲
          </div>

          <h3 class="font-bold text-slate-800">ثبت پهپاد</h3>

          <p class="mt-2 text-sm leading-6 text-slate-500">
            مشخصات پهپاد موردنظر خود را در سامانه ثبت کنید.
          </p>
        </div>

        <!-- Step 3 -->
        <div class="relative rounded-xl border border-slate-100 bg-slate-50 p-5">
          <div
            class="mb-4 flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white"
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
