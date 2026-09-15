<script setup lang="ts">
import AdminLayout from '@/layouts/AdminLayout.vue';
import * as adminService from '@/services/admin.service';
import { useAuthStore } from '@/stores/auth.store';
import { USER_ROLE_LABELS, type AdminUserDetail } from '@/types/admin';
import { ArrowRight } from 'lucide-vue-next';
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const userId = route.params.id as string;

const detail = ref<AdminUserDetail | null>(null);
const loading = ref(true);
const errorMessage = ref('');

const showStatusModal = ref(false);
const targetIsActive = ref(false);
const statusReason = ref('');
const statusError = ref('');
const savingStatus = ref(false);

const isSelf = computed(() => authStore.user?.id === userId);

async function load() {
  loading.value = true;
  errorMessage.value = '';
  try {
    detail.value = await adminService.getUser(userId);
  } catch (err: any) {
    errorMessage.value =
      err?.response?.data?.error?.message ?? 'دریافت اطلاعات کاربر با خطا مواجه شد.';
  } finally {
    loading.value = false;
  }
}

onMounted(load);

function openStatusModal(nextIsActive: boolean) {
  targetIsActive.value = nextIsActive;
  statusReason.value = '';
  statusError.value = '';
  showStatusModal.value = true;
}

async function confirmStatusChange() {
  savingStatus.value = true;
  statusError.value = '';
  try {
    await adminService.updateUserStatus(
      userId,
      targetIsActive.value,
      statusReason.value || undefined,
    );
    showStatusModal.value = false;
    await load();
  } catch (err: any) {
    statusError.value = err?.response?.data?.error?.message ?? 'تغییر وضعیت کاربر با خطا مواجه شد.';
  } finally {
    savingStatus.value = false;
  }
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString('fa-IR');
}
</script>

<template>
  <AdminLayout>
    <button
      @click="router.push('/admin/users')"
      class="flex items-center gap-1 text-sm text-gray-500 hover:text-primary-600 mb-4 transition"
    >
      <ArrowRight :size="16" />
      بازگشت به لیست کاربران
    </button>

    <div v-if="loading" class="text-gray-500 text-sm">در حال بارگذاری...</div>
    <div v-else-if="errorMessage" class="bg-white rounded-xl shadow p-6 text-sm text-red-600">
      {{ errorMessage }}
    </div>

    <div v-else-if="detail" class="space-y-6">
      <!-- اطلاعات کاربر -->
      <div class="bg-white rounded-xl shadow p-6">
        <div class="flex items-center justify-between mb-4">
          <h1 class="text-xl font-bold text-gray-800">{{ detail.user.fullName }}</h1>
          <span
            class="text-xs px-2 py-1 rounded-full"
            :class="
              detail.user.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
            "
          >
            {{ detail.user.isActive ? 'فعال' : 'غیرفعال' }}
          </span>
        </div>

        <div class="grid sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p class="text-gray-400 mb-1">ایمیل</p>
            <p class="text-gray-800">{{ detail.user.email }}</p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">تلفن</p>
            <p class="text-gray-800">{{ detail.user.phone ?? '—' }}</p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">نقش</p>
            <p class="text-gray-800">{{ USER_ROLE_LABELS[detail.user.role] }}</p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">تاریخ ثبت‌نام</p>
            <p class="text-gray-800">{{ formatDate(detail.user.createdAt) }}</p>
          </div>
          <div v-if="detail.user.company">
            <p class="text-gray-400 mb-1">شرکت</p>
            <p class="text-gray-800">{{ detail.user.company.name }}</p>
          </div>
        </div>

        <!-- پروفایل متقاضی (در صورت وجود) -->
        <div v-if="detail.user.applicantProfile" class="mt-5 pt-5 border-t border-gray-100">
          <h2 class="text-sm font-medium text-gray-500 mb-3">اطلاعات پروفایل متقاضی</h2>
          <div class="grid sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p class="text-gray-400 mb-1">کد ملی</p>
              <p class="text-gray-800">{{ detail.user.applicantProfile.nationalId ?? '—' }}</p>
            </div>
            <div>
              <p class="text-gray-400 mb-1">شهر</p>
              <p class="text-gray-800">{{ detail.user.applicantProfile.city ?? '—' }}</p>
            </div>
            <div class="sm:col-span-2">
              <p class="text-gray-400 mb-1">آدرس</p>
              <p class="text-gray-800">{{ detail.user.applicantProfile.address ?? '—' }}</p>
            </div>
            <div>
              <p class="text-gray-400 mb-1">کد پستی</p>
              <p class="text-gray-800">{{ detail.user.applicantProfile.postalCode ?? '—' }}</p>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-3 mt-5 pt-5 border-t border-gray-100">
          <button
            v-if="detail.user.isActive"
            :disabled="isSelf"
            @click="openStatusModal(false)"
            class="rounded-lg px-4 py-2 text-sm font-medium transition bg-red-600 hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed text-white"
          >
            غیرفعال‌سازی کاربر
          </button>
          <button
            v-else
            @click="openStatusModal(true)"
            class="rounded-lg px-4 py-2 text-sm font-medium transition bg-green-600 hover:bg-green-700 text-white"
          >
            فعال‌سازی کاربر
          </button>
          <p v-if="isSelf" class="text-xs text-gray-400">
            شما نمی‌توانید حساب کاربری خودتان را غیرفعال کنید.
          </p>
        </div>
      </div>

      <!-- آمار -->
      <div class="grid grid-cols-2 gap-4">
        <div class="bg-white rounded-xl shadow p-4 text-center">
          <p class="text-2xl font-bold text-gray-800">{{ detail.stats.droneCount }}</p>
          <p class="text-xs text-gray-500 mt-1">تعداد پهپاد</p>
        </div>
        <div class="bg-white rounded-xl shadow p-4 text-center">
          <p class="text-2xl font-bold text-gray-800">{{ detail.stats.applicationCount }}</p>
          <p class="text-xs text-gray-500 mt-1">تعداد درخواست مجوز</p>
        </div>
      </div>
    </div>

    <!-- Modal تغییر وضعیت -->
    <div
      v-if="showStatusModal"
      class="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4"
    >
      <div class="bg-white rounded-xl shadow-lg p-6 w-full max-w-sm">
        <h3 class="font-bold text-gray-800 mb-3">
          {{ targetIsActive ? 'فعال‌سازی' : 'غیرفعال‌سازی' }} کاربر «{{ detail?.user.fullName }}»
        </h3>
        <p class="text-sm text-gray-500 mb-3">
          آیا از این تغییر وضعیت مطمئن هستید؟ این عملیات بلافاصله اعمال می‌شود.
        </p>
        <label class="block text-sm mb-1 text-gray-600">دلیل (اختیاری)</label>
        <textarea
          v-model="statusReason"
          rows="3"
          class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
        ></textarea>
        <p v-if="statusError" class="text-sm text-red-600 mt-2">{{ statusError }}</p>
        <div class="flex items-center gap-3 mt-4">
          <button
            @click="confirmStatusChange"
            :disabled="savingStatus"
            class="bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white rounded-lg px-4 py-2 text-sm font-medium transition"
          >
            {{ savingStatus ? 'در حال ثبت...' : 'تأیید' }}
          </button>
          <button
            @click="showStatusModal = false"
            class="bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg px-4 py-2 text-sm font-medium transition"
          >
            انصراف
          </button>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>
