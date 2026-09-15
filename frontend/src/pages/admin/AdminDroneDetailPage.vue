<script setup lang="ts">
import AdminLayout from '@/layouts/AdminLayout.vue';
import * as adminService from '@/services/admin.service';
import {
  DRONE_IMAGE_TYPE_LABELS,
  DRONE_TYPE_LABELS,
  DRONE_VERIFICATION_LABELS,
  type AdminDroneDetail,
  type DroneVerificationStatus,
} from '@/types/admin';
import { ArrowRight } from 'lucide-vue-next';
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();
const droneId = route.params.id as string;

const detail = ref<AdminDroneDetail | null>(null);
const loading = ref(true);
const errorMessage = ref('');

const showStatusModal = ref(false);
const targetStatus = ref<DroneVerificationStatus | null>(null);
const statusReason = ref('');
const statusError = ref('');
const savingStatus = ref(false);

// سرور تصاویر را به‌صورت مسیر نسبی (/uploads/...) برمی‌گرداند؛ باید به آدرس ریشه API متصل شود
// (نه به baseURL که شامل پیشوند /api است). در صورتی که در پروژه شما تابع مشترکی برای این کار
// وجود دارد (مثلاً در drones.service.ts سمت اپلیکنت)، بهتر است همان استفاده شود.
const API_ORIGIN = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000/api').replace(
  /\/api\/?$/,
  '',
);
function resolveImageUrl(url: string): string {
  return `${API_ORIGIN}${url}`;
}

const statusButtonLabels: Record<DroneVerificationStatus, string> = {
  VERIFIED: 'تأیید پهپاد',
  REJECTED: 'رد پهپاد',
  PENDING: 'بازگشت به در انتظار بررسی',
};

const availableTransitions = computed<DroneVerificationStatus[]>(() => {
  if (!detail.value) return [];
  return (['VERIFIED', 'REJECTED', 'PENDING'] as DroneVerificationStatus[]).filter(
    (status) => status !== detail.value!.verificationStatus,
  );
});

async function load() {
  loading.value = true;
  errorMessage.value = '';
  try {
    detail.value = await adminService.getDrone(droneId);
  } catch (err: any) {
    errorMessage.value =
      err?.response?.data?.error?.message ?? 'دریافت اطلاعات پهپاد با خطا مواجه شد.';
  } finally {
    loading.value = false;
  }
}

onMounted(load);

function openStatusModal(status: DroneVerificationStatus) {
  targetStatus.value = status;
  statusReason.value = '';
  statusError.value = '';
  showStatusModal.value = true;
}

async function confirmStatusChange() {
  if (!targetStatus.value) return;
  savingStatus.value = true;
  statusError.value = '';
  try {
    await adminService.updateDroneVerification(
      droneId,
      targetStatus.value,
      statusReason.value || undefined,
    );
    showStatusModal.value = false;
    await load();
  } catch (err: any) {
    statusError.value =
      err?.response?.data?.error?.message ?? 'تغییر وضعیت تأیید پهپاد با خطا مواجه شد.';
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
      @click="router.push('/admin/drones')"
      class="flex items-center gap-1 text-sm text-gray-500 hover:text-primary-600 mb-4 transition"
    >
      <ArrowRight :size="16" />
      بازگشت به لیست پهپادها
    </button>

    <div v-if="loading" class="text-gray-500 text-sm">در حال بارگذاری...</div>
    <div v-else-if="errorMessage" class="bg-white rounded-xl shadow p-6 text-sm text-red-600">
      {{ errorMessage }}
    </div>

    <div v-else-if="detail" class="space-y-6">
      <!-- اطلاعات پهپاد -->
      <div class="bg-white rounded-xl shadow p-6">
        <div class="flex items-center justify-between mb-4">
          <h1 class="text-xl font-bold text-gray-800">{{ detail.model }}</h1>
          <span class="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600">
            {{ DRONE_VERIFICATION_LABELS[detail.verificationStatus] }}
          </span>
        </div>

        <div class="grid sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p class="text-gray-400 mb-1">سازنده</p>
            <p class="text-gray-800">{{ detail.manufacturer }}</p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">نوع پهپاد</p>
            <p class="text-gray-800">{{ DRONE_TYPE_LABELS[detail.droneType] }}</p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">شماره سریال</p>
            <p class="text-gray-800 font-mono text-xs">{{ detail.serialNumber }}</p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">شماره سریال بدنه</p>
            <p class="text-gray-800 font-mono text-xs">{{ detail.bodySerialNumber }}</p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">شماره سریال کنترلر</p>
            <p class="text-gray-800 font-mono text-xs">{{ detail.controllerSerialNumber }}</p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">شماره ثبت</p>
            <p class="text-gray-800 font-mono text-xs">{{ detail.registrationNumber ?? '—' }}</p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">وزن (کیلوگرم)</p>
            <p class="text-gray-800">{{ detail.weightKg ?? '—' }}</p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">حداکثر ارتفاع (متر)</p>
            <p class="text-gray-800">{{ detail.maxAltitudeM ?? '—' }}</p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">برد (کیلومتر)</p>
            <p class="text-gray-800">{{ detail.rangeKm ?? '—' }}</p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">تاریخ ثبت</p>
            <p class="text-gray-800">{{ formatDate(detail.createdAt) }}</p>
          </div>
        </div>

        <div class="flex items-center gap-3 mt-5 pt-5 border-t border-gray-100 flex-wrap">
          <button
            v-for="status in availableTransitions"
            :key="status"
            @click="openStatusModal(status)"
            class="rounded-lg px-4 py-2 text-sm font-medium transition"
            :class="{
              'bg-green-600 hover:bg-green-700 text-white': status === 'VERIFIED',
              'bg-red-600 hover:bg-red-700 text-white': status === 'REJECTED',
              'bg-gray-100 hover:bg-gray-200 text-gray-700': status === 'PENDING',
            }"
          >
            {{ statusButtonLabels[status] }}
          </button>
        </div>
      </div>

      <!-- مالک -->
      <div class="bg-white rounded-xl shadow p-6">
        <h2 class="font-bold text-gray-800 mb-4">مالک پهپاد</h2>
        <div class="grid sm:grid-cols-3 gap-4 text-sm">
          <div>
            <p class="text-gray-400 mb-1">نام</p>
            <p class="text-gray-800">{{ detail.owner.fullName }}</p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">ایمیل</p>
            <p class="text-gray-800">{{ detail.owner.email }}</p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">تلفن</p>
            <p class="text-gray-800">{{ detail.owner.phone ?? '—' }}</p>
          </div>
        </div>
        <button
          @click="router.push(`/admin/users/${detail.owner.id}`)"
          class="text-primary-600 hover:text-primary-700 text-xs font-medium mt-3"
        >
          مشاهده پروفایل کاربر
        </button>
      </div>

      <!-- تصاویر -->
      <div class="bg-white rounded-xl shadow p-6">
        <h2 class="font-bold text-gray-800 mb-4">تصاویر ثبت‌شده</h2>
        <div v-if="detail.images.length === 0" class="text-sm text-gray-400">
          تصویری ثبت نشده است.
        </div>
        <div v-else class="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <a
            v-for="image in detail.images"
            :key="image.id"
            :href="resolveImageUrl(image.url)"
            target="_blank"
            rel="noopener"
            class="block rounded-lg overflow-hidden border border-gray-100"
          >
            <img
              :src="resolveImageUrl(image.url)"
              :alt="DRONE_IMAGE_TYPE_LABELS[image.type]"
              class="w-full h-32 object-cover"
            />
            <p class="text-xs text-gray-500 text-center py-1.5 bg-gray-50">
              {{ DRONE_IMAGE_TYPE_LABELS[image.type] }}
            </p>
          </a>
        </div>
      </div>
    </div>

    <!-- Modal تغییر وضعیت تأیید -->
    <div
      v-if="showStatusModal"
      class="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4"
    >
      <div class="bg-white rounded-xl shadow-lg p-6 w-full max-w-sm">
        <h3 class="font-bold text-gray-800 mb-3">
          {{ targetStatus ? statusButtonLabels[targetStatus] : '' }} «{{ detail?.model }}»
        </h3>
        <p class="text-sm text-gray-500 mb-3">
          آیا از این تغییر وضعیت مطمئن هستید؟ این عملیات بلافاصله اعمال می‌شود.
        </p>
        <label class="block text-sm mb-1 text-gray-600">
          دلیل {{ targetStatus === 'REJECTED' ? '(الزامی، حداقل ۳ کاراکتر)' : '(اختیاری)' }}
        </label>
        <textarea
          v-model="statusReason"
          rows="3"
          class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
        ></textarea>
        <p v-if="statusError" class="text-sm text-red-600 mt-2">{{ statusError }}</p>
        <div class="flex items-center gap-3 mt-4">
          <button
            @click="confirmStatusChange"
            :disabled="
              savingStatus || (targetStatus === 'REJECTED' && statusReason.trim().length < 3)
            "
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
