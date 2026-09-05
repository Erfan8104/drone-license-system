<script setup lang="ts">
import FlightAreaMap from '@/components/FlightAreaMap.vue';
import CompanyLayout from '@/layouts/CompanyLayout.vue';
import * as companyService from '@/services/company.service';
import { useCompanyStore } from '@/stores/company.store';
import { ACTIVITY_TYPE_LABELS } from '@/types/application';
import { DISPATCH_STATUS_LABELS, type CompanyApplicationDetail } from '@/types/company';
import { ArrowRight } from 'lucide-vue-next';
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();
const companyStore = useCompanyStore();
const applicationId = route.params.id as string;

const detail = ref<CompanyApplicationDetail | null>(null);
const loading = ref(true);
const errorMessage = ref('');
const actionError = ref('');
const acting = ref(false);
const showRejectModal = ref(false);
const rejectReason = ref('');
const actionMessage = ref('');

// Phase 6: حتی اگر Dispatch هنوز PENDING/VIEWED باشد، وقتی شرکت ACTIVE نیست
// (PENDING/SUSPENDED/REJECTED) نباید بتواند اقدامی انجام دهد — همان قانونی که Backend
// enforce می‌کند، برای تجربه کاربری بهتر در Frontend هم رعایت می‌شود.
const isCompanyActive = computed(() => companyStore.profile?.status === 'ACTIVE');
const canAct = computed(
  () =>
    isCompanyActive.value &&
    (detail.value?.dispatch.status === 'PENDING' || detail.value?.dispatch.status === 'VIEWED'),
);

function formatDate(value: string | null): string {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('fa-IR');
}

async function load() {
  loading.value = true;
  errorMessage.value = '';
  try {
    // اولین بار که Company درخواست را باز می‌کند، وضعیت Dispatch از PENDING به VIEWED می‌رود.
    const result = await companyService.viewApplication(applicationId);
    detail.value = result;
  } catch (err: any) {
    errorMessage.value =
      err?.response?.data?.error?.message ?? 'دریافت اطلاعات درخواست با خطا مواجه شد.';
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  if (!companyStore.profile) companyStore.fetchProfile();
  load();
});

async function handleApprove() {
  if (!confirm('آیا از تأیید این درخواست مطمئن هستید؟')) return;
  actionError.value = '';
  acting.value = true;
  try {
    detail.value = await companyService.approveApplication(applicationId);
    actionMessage.value = 'درخواست با موفقیت تأیید شد.';
  } catch (err: any) {
    actionError.value =
      err?.response?.data?.error?.message ?? 'تأیید درخواست با خطا مواجه شد.';
    // ممکن است در اثر یک Approve همزمان توسط شرکت دیگر باشد؛ اطلاعات را دوباره بگیر.
    await load();
  } finally {
    acting.value = false;
  }
}

function openRejectModal() {
  rejectReason.value = '';
  actionError.value = '';
  showRejectModal.value = true;
}

async function confirmReject() {
  if (rejectReason.value.trim().length < 5) {
    actionError.value = 'دلیل رد باید حداقل ۵ کاراکتر باشد.';
    return;
  }
  acting.value = true;
  try {
    detail.value = await companyService.rejectApplication(applicationId, rejectReason.value.trim());
    actionMessage.value = 'درخواست با موفقیت رد شد.';
    showRejectModal.value = false;
  } catch (err: any) {
    actionError.value = err?.response?.data?.error?.message ?? 'رد درخواست با خطا مواجه شد.';
  } finally {
    acting.value = false;
  }
}
</script>

<template>
  <CompanyLayout>
    <button
      @click="router.push('/company/applications')"
      class="flex items-center gap-1 text-sm text-gray-500 hover:text-primary-600 mb-4 transition"
    >
      <ArrowRight :size="16" />
      بازگشت به لیست درخواست‌ها
    </button>

    <div v-if="loading" class="text-gray-500 text-sm">در حال بارگذاری...</div>
    <div v-else-if="errorMessage" class="bg-white rounded-xl shadow p-6 text-sm text-red-600">
      {{ errorMessage }}
    </div>

    <div v-else-if="detail" class="space-y-6">
      <div class="bg-white rounded-xl shadow p-6">
        <div class="flex items-center justify-between mb-4">
          <h1 class="text-xl font-bold text-gray-800">اطلاعات درخواست</h1>
          <span class="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600">
            وضعیت Dispatch: {{ DISPATCH_STATUS_LABELS[detail.dispatch.status] }}
          </span>
        </div>

        <div class="grid sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p class="text-gray-400 mb-1">متقاضی</p>
            <p class="text-gray-800 font-medium">{{ detail.application.applicant.fullName }}</p>
            <p class="text-gray-500 text-xs mt-0.5">
              {{ detail.application.applicant.phone ?? '—' }} · {{ detail.application.applicant.email }}
            </p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">نوع فعالیت</p>
            <p class="text-gray-800">
              {{ detail.application.activityType ? ACTIVITY_TYPE_LABELS[detail.application.activityType] : '—' }}
            </p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">تاریخ / بازه پرواز</p>
            <p class="text-gray-800">
              {{ formatDate(detail.application.flightDate) }}
              <span v-if="detail.application.flightTimeFrom">
                ({{ detail.application.flightTimeFrom }} تا {{ detail.application.flightTimeTo }})
              </span>
            </p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">حداکثر ارتفاع</p>
            <p class="text-gray-800">{{ detail.application.maxAltitudeM ?? '—' }} متر</p>
          </div>
          <div v-if="detail.application.drone">
            <p class="text-gray-400 mb-1">پهپاد</p>
            <p class="text-gray-800">
              {{ detail.application.drone.model }} — {{ detail.application.drone.serialNumber }}
            </p>
          </div>
          <div v-if="detail.application.description">
            <p class="text-gray-400 mb-1">توضیحات</p>
            <p class="text-gray-800">{{ detail.application.description }}</p>
          </div>
        </div>
      </div>

      <div v-if="detail.application.flightArea" class="bg-white rounded-xl shadow p-6">
        <h2 class="font-bold text-gray-800 mb-4">محدوده پرواز</h2>
        <!-- Company فقط می‌تواند محدوده پرواز متقاضی را مشاهده کند؛ readOnly است. -->
        <FlightAreaMap :model-value="detail.application.flightArea.geometry" :read-only="true" />
      </div>

      <div class="bg-white rounded-xl shadow p-6">
        <p v-if="actionMessage" class="text-sm text-green-600 mb-3">{{ actionMessage }}</p>
        <p v-if="actionError" class="text-sm text-red-600 mb-3">{{ actionError }}</p>

        <p v-if="!isCompanyActive" class="text-sm text-amber-600 mb-3">
          <span v-if="companyStore.profile?.status === 'PENDING'">
            حساب شرکت شما هنوز توسط مدیر سیستم تأیید نشده و امکان تأیید/رد درخواست وجود ندارد.
          </span>
          <span v-else-if="companyStore.profile?.status === 'SUSPENDED'">
            حساب شرکت شما تعلیق شده و امکان تأیید/رد درخواست جدید وجود ندارد.
            <template v-if="companyStore.profile?.statusReason">
              (دلیل: «{{ companyStore.profile.statusReason }}»)
            </template>
          </span>
          <span v-else>
            حساب شرکت شما در وضعیت فعال نیست و امکان تأیید/رد درخواست وجود ندارد.
          </span>
        </p>

        <div v-if="canAct" class="flex items-center gap-3">
          <button
            @click="handleApprove"
            :disabled="acting"
            class="bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded-lg px-4 py-2 text-sm font-medium transition"
          >
            تأیید درخواست
          </button>
          <button
            @click="openRejectModal"
            :disabled="acting"
            class="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-lg px-4 py-2 text-sm font-medium transition"
          >
            رد درخواست
          </button>
        </div>
        <p
          v-else-if="isCompanyActive && detail.dispatch.status !== 'PENDING' && detail.dispatch.status !== 'VIEWED'"
          class="text-sm text-gray-500"
        >
          این درخواست قبلاً توسط شرکت شما بررسی شده است
          <span v-if="detail.dispatch.reviewNote">— دلیل: «{{ detail.dispatch.reviewNote }}»</span>
        </p>
      </div>
    </div>

    <!-- Modal رد درخواست -->
    <div
      v-if="showRejectModal"
      class="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4"
    >
      <div class="bg-white rounded-xl shadow-lg p-6 w-full max-w-sm">
        <h3 class="font-bold text-gray-800 mb-3">رد درخواست</h3>
        <label class="block text-sm mb-1 text-gray-600">دلیل رد</label>
        <textarea
          v-model="rejectReason"
          rows="3"
          placeholder="مثلاً: محدوده پرواز خارج از محدوده عملیاتی شرکت است."
          class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-400"
        ></textarea>
        <p v-if="actionError" class="text-sm text-red-600 mt-2">{{ actionError }}</p>
        <div class="flex items-center gap-3 mt-4">
          <button
            @click="confirmReject"
            :disabled="acting"
            class="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-lg px-4 py-2 text-sm font-medium transition"
          >
            {{ acting ? 'در حال ثبت...' : 'ثبت رد درخواست' }}
          </button>
          <button
            @click="showRejectModal = false"
            class="bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg px-4 py-2 text-sm font-medium transition"
          >
            انصراف
          </button>
        </div>
      </div>
    </div>
  </CompanyLayout>
</template>
