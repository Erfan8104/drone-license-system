<script setup lang="ts">
import FlightAreaMap from '@/components/FlightAreaMap.vue';
import CompanyLayout from '@/layouts/CompanyLayout.vue';
import * as companyService from '@/services/company.service';
import { resolveAssetUrl as resolveDroneAssetUrl } from '@/services/drones.service';
import { resolveAssetUrl as resolveFriendAssetUrl } from '@/services/friends.service';
import { useCompanyStore } from '@/stores/company.store';
import { ACTIVITY_TYPE_LABELS } from '@/types/application';
import { DISPATCH_STATUS_LABELS, type CompanyApplicationDetail } from '@/types/company';
import { DRONE_TYPE_LABELS } from '@/types/drone';
import { ArrowRight, CheckCircle2, XCircle } from 'lucide-vue-next';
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

const isCompanyActive = computed(() => companyStore.profile?.status === 'ACTIVE');
const canAct = computed(
  () =>
    isCompanyActive.value &&
    (detail.value?.dispatch.status === 'PENDING' || detail.value?.dispatch.status === 'VIEWED'),
);

const statusBadgeClass: Record<string, string> = {
  PENDING: 'bg-blue-100 text-blue-700',
  VIEWED: 'bg-amber-100 text-amber-700',
  APPROVED: 'bg-green-100 text-green-700',
  REJECTED: 'bg-red-100 text-red-700',
  CLOSED: 'bg-gray-100 text-gray-500',
};

function formatDate(value: string | null): string {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('fa-IR');
}

function formatDateTime(value: string | null): string {
  if (!value) return '—';
  return new Date(value).toLocaleString('fa-IR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function imageTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    SERIAL_LABEL: 'برچسب سریال',
    PROPELLER: 'ملخ',
    OVERALL: 'نمای کلی',
    NATIONAL_ID_CARD: 'کارت ملی',
    LICENSE: 'مجوز',
  };
  return labels[type] ?? type;
}

function verificationLabel(status: string): string {
  return { PENDING: 'در انتظار بررسی', VERIFIED: 'تأییدشده', REJECTED: 'ردشده' }[status] ?? status;
}

function isPdfDocument(url: string): boolean {
  return /\.pdf(?:$|[?#])/i.test(url);
}

function documentUrl(url: string): string {
  return resolveDroneAssetUrl(url);
}

async function load() {
  loading.value = true;
  errorMessage.value = '';
  try {
    const result = await companyService.getApplication(applicationId);
    detail.value = result;
  } catch (err: any) {
    errorMessage.value =
      err?.response?.data?.error?.message ?? 'دریافت اطلاعات درخواست با خطا مواجه شد.';
  } finally {
    loading.value = false;
  }

  if (detail.value?.dispatch.status === 'PENDING') {
    companyService
      .viewApplication(applicationId)
      .then((result) => {
        detail.value = result;
      })
      .catch(() => {
        // شکست ثبت «مشاهده‌شده» نباید مانع نمایش اطلاعات درخواست شود.
      });
  }
}

onMounted(() => {
  if (!companyStore.profile) companyStore.fetchProfile();
  load();
});

async function handleApprove() {
  if (!confirm('آیا از تأیید این درخواست مطمئن هستید؟')) return;
  actionError.value = '';
  actionMessage.value = '';
  acting.value = true;
  try {
    detail.value = await companyService.approveApplication(applicationId);
    actionMessage.value = 'درخواست با موفقیت تأیید شد.';
  } catch (err: any) {
    actionError.value = err?.response?.data?.error?.message ?? 'تأیید درخواست با خطا مواجه شد.';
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
  actionMessage.value = '';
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
      type="button"
      @click="router.push('/company/applications')"
      class="flex items-center gap-1 text-sm text-gray-500 hover:text-primary-600 mb-4 transition"
    >
      <ArrowRight :size="16" />
      بازگشت به لیست درخواست‌ها
    </button>

    <div v-if="loading" class="text-gray-500 text-sm py-8 text-center">در حال بارگذاری...</div>

    <div v-else-if="errorMessage" class="bg-white rounded-xl shadow p-6 text-sm text-red-600">
      {{ errorMessage }}
    </div>

    <div v-else-if="detail" class="space-y-6">
      <!-- هدر وضعیت -->
      <div class="bg-white rounded-xl shadow p-6">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h1 class="text-xl font-bold text-gray-800">جزئیات درخواست</h1>
          <span
            class="text-xs px-3 py-1.5 rounded-full font-medium"
            :class="statusBadgeClass[detail.dispatch.status]"
          >
            {{ DISPATCH_STATUS_LABELS[detail.dispatch.status] }}
          </span>
        </div>

        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
          <div>
            <p class="text-gray-400 mb-1">شماره درخواست</p>
            <p class="text-gray-800 font-mono text-xs">{{ detail.application.id }}</p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">استان و شهر عملیات</p>
            <p class="text-gray-800">
              {{ detail.application.flightProvince ?? '—' }} /
              {{ detail.application.flightCity ?? '—' }}
            </p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">کد ملی</p>
            <p class="text-gray-800">
              {{ detail.application.applicant.applicantProfile?.nationalId ?? '—' }}
            </p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">شهر محل سکونت</p>
            <p class="text-gray-800">
              {{ detail.application.applicant.applicantProfile?.city ?? '—' }}
            </p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">کد پستی</p>
            <p class="text-gray-800">
              {{ detail.application.applicant.applicantProfile?.postalCode ?? '—' }}
            </p>
          </div>
          <div class="sm:col-span-2">
            <p class="text-gray-400 mb-1">آدرس محل سکونت</p>
            <p class="text-gray-800 leading-relaxed">
              {{ detail.application.applicant.applicantProfile?.address ?? '—' }}
            </p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">تاریخ دریافت توسط شرکت</p>
            <p class="text-gray-800">{{ formatDateTime(detail.dispatch.assignedAt) }}</p>
          </div>
          <div v-if="detail.dispatch.viewedAt">
            <p class="text-gray-400 mb-1">اولین مشاهده</p>
            <p class="text-gray-800">{{ formatDateTime(detail.dispatch.viewedAt) }}</p>
          </div>
          <div v-if="detail.dispatch.reviewedAt">
            <p class="text-gray-400 mb-1">زمان بررسی</p>
            <p class="text-gray-800">{{ formatDateTime(detail.dispatch.reviewedAt) }}</p>
          </div>
        </div>
      </div>

      <!-- جزئیات کامل پهپاد -->
      <div v-if="detail.application.drone" class="bg-white rounded-xl shadow p-6">
        <h2 class="font-bold text-gray-800 mb-4">جزئیات پهپاد</h2>
        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
          <div>
            <p class="text-gray-400 mb-1">مدل</p>
            <p class="text-gray-800">{{ detail.application.drone.model }}</p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">سازنده</p>
            <p class="text-gray-800">{{ detail.application.drone.manufacturer }}</p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">نوع</p>
            <p class="text-gray-800">{{ DRONE_TYPE_LABELS[detail.application.drone.droneType] }}</p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">شماره سریال اصلی</p>
            <p class="text-gray-800">{{ detail.application.drone.serialNumber }}</p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">شماره سریال بدنه</p>
            <p class="text-gray-800">{{ detail.application.drone.bodySerialNumber }}</p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">شماره سریال کنترلر</p>
            <p class="text-gray-800">{{ detail.application.drone.controllerSerialNumber }}</p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">شماره ثبت</p>
            <p class="text-gray-800">{{ detail.application.drone.registrationNumber ?? '—' }}</p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">وزن</p>
            <p class="text-gray-800">{{ detail.application.drone.weightKg ?? '—' }} کیلوگرم</p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">برد</p>
            <p class="text-gray-800">{{ detail.application.drone.rangeKm ?? '—' }} کیلومتر</p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">وضعیت تأیید پهپاد</p>
            <p class="text-gray-800">
              {{ verificationLabel(detail.application.drone.verificationStatus) }}
            </p>
          </div>
        </div>
        <div
          v-if="detail.application.drone.images.length"
          class="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3"
        >
          <figure
            v-for="image in detail.application.drone.images"
            :key="image.id"
            class="overflow-hidden rounded-lg border border-gray-200 bg-gray-50"
          >
            <img
              :src="resolveDroneAssetUrl(image.url)"
              :alt="imageTypeLabel(image.type)"
              class="h-40 w-full object-contain"
            />
            <figcaption
              class="border-t border-gray-200 px-3 py-2 text-center text-xs text-gray-600"
            >
              {{ imageTypeLabel(image.type) }}
            </figcaption>
          </figure>
        </div>
        <p v-else class="mt-4 text-sm text-gray-400">تصویری برای این پهپاد ثبت نشده است.</p>
      </div>

      <!-- مدارک بارگذاری‌شده -->
      <div class="rounded-xl bg-white p-6 shadow">
        <h2 class="mb-4 font-bold text-gray-800">مدارک درخواست</h2>

        <div class="mb-4 rounded-lg border border-blue-100 bg-blue-50 p-4 text-sm">
          <span class="text-gray-500">نام ارگان مرتبط با مجوز:</span>
          <strong class="mr-2 text-gray-800">
            {{ detail.application.permitOrganizationName ?? 'ثبت نشده' }}
          </strong>
        </div>

        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <article
            v-for="document in [
              {
                label: 'تصویر کارت ملی',
                url: detail.application.nationalCardDocumentUrl,
              },
              {
                label: 'گواهینامه خلبان',
                url: detail.application.activityLicenseDocumentUrl,
              },
              {
                label: 'درخواست مجوز یا قرارداد',
                url: detail.application.permitDocumentUrl,
              },
            ]"
            :key="document.label"
            class="overflow-hidden rounded-xl border border-gray-200 bg-gray-50"
          >
            <div class="border-b border-gray-200 px-4 py-3">
              <h3 class="text-sm font-semibold text-gray-800">{{ document.label }}</h3>
            </div>

            <div v-if="document.url" class="p-3">
              <img
                v-if="!isPdfDocument(document.url)"
                :src="documentUrl(document.url)"
                :alt="document.label"
                class="h-44 w-full rounded-lg bg-white object-contain"
              />
              <div
                v-else
                class="flex h-44 items-center justify-center rounded-lg bg-red-50 text-sm font-medium text-red-700"
              >
                فایل PDF
              </div>

              <a
                :href="documentUrl(document.url)"
                target="_blank"
                rel="noopener noreferrer"
                class="mt-3 block rounded-lg bg-primary-600 px-3 py-2 text-center text-xs font-medium text-white transition hover:bg-primary-700"
              >
                مشاهده فایل
              </a>
            </div>
            <p v-else class="p-5 text-sm text-gray-400">این مدرک بارگذاری نشده است.</p>
          </article>
        </div>
      </div>

      <!-- هم‌تیمی‌ها -->
      <div class="bg-white rounded-xl shadow p-6">
        <h2 class="font-bold text-gray-800 mb-4">هم‌تیمی‌ها</h2>
        <div v-if="detail.application.teamMembers.length" class="space-y-5">
          <article
            v-for="member in detail.application.teamMembers"
            :key="member.id"
            class="rounded-xl border border-gray-200 p-4"
          >
            <h3 class="font-semibold text-gray-800">
              {{ member.friend.firstName }} {{ member.friend.lastName }}
            </h3>
            <div class="mt-3 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p class="text-gray-400 mb-1">کد ملی</p>
                <p>{{ member.friend.nationalId }}</p>
              </div>
              <div>
                <p class="text-gray-400 mb-1">تاریخ تولد</p>
                <p>{{ formatDate(member.friend.birthDate) }}</p>
              </div>
              <div>
                <p class="text-gray-400 mb-1">تلفن</p>
                <p>{{ member.friend.phone }}</p>
              </div>
              <div>
                <p class="text-gray-400 mb-1">آدرس</p>
                <p>{{ member.friend.address ?? '—' }}</p>
              </div>
            </div>
            <div
              v-if="member.friend.images.length"
              class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4"
            >
              <figure
                v-for="image in member.friend.images"
                :key="image.id"
                class="overflow-hidden rounded-lg border border-gray-200 bg-gray-50"
              >
                <img
                  :src="resolveFriendAssetUrl(image.url)"
                  :alt="imageTypeLabel(image.type)"
                  class="h-36 w-full object-contain"
                />
                <figcaption
                  class="border-t border-gray-200 px-2 py-1.5 text-center text-xs text-gray-600"
                >
                  {{ imageTypeLabel(image.type) }}
                </figcaption>
              </figure>
            </div>
          </article>
        </div>
        <p v-else class="text-sm text-gray-400">برای این درخواست هم‌تیمی ثبت نشده است.</p>
      </div>

      <!-- اطلاعات متقاضی و پرواز -->
      <div class="bg-white rounded-xl shadow p-6">
        <h2 class="font-bold text-gray-800 mb-4">اطلاعات درخواست</h2>
        <div class="grid sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p class="text-gray-400 mb-1">متقاضی</p>
            <p class="text-gray-800 font-medium">{{ detail.application.applicant.fullName }}</p>
            <p class="text-gray-500 text-xs mt-0.5">
              {{ detail.application.applicant.phone ?? '—' }} ·
              {{ detail.application.applicant.email }}
            </p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">نوع فعالیت</p>
            <p class="text-gray-800">
              {{
                detail.application.activityType
                  ? ACTIVITY_TYPE_LABELS[detail.application.activityType]
                  : '—'
              }}
            </p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">استان و شهر عملیات</p>
            <p class="text-gray-800">
              {{ detail.application.flightProvince ?? '—' }} /
              {{ detail.application.flightCity ?? '—' }}
            </p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">کد ملی</p>
            <p class="text-gray-800">
              {{ detail.application.applicant.applicantProfile?.nationalId ?? '—' }}
            </p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">شهر محل سکونت</p>
            <p class="text-gray-800">
              {{ detail.application.applicant.applicantProfile?.city ?? '—' }}
            </p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">کد پستی</p>
            <p class="text-gray-800">
              {{ detail.application.applicant.applicantProfile?.postalCode ?? '—' }}
            </p>
          </div>
          <div class="sm:col-span-2">
            <p class="text-gray-400 mb-1">آدرس محل سکونت</p>
            <p class="text-gray-800 leading-relaxed">
              {{ detail.application.applicant.applicantProfile?.address ?? '—' }}
            </p>
          </div>
          <div>
            <p class="text-gray-400 mb-1">تاریخ / بازه پرواز</p>
            <p class="text-gray-800">
              {{ formatDate(detail.application.flightDate) }}
              <span v-if="detail.application.flightTimeFrom" class="text-gray-500">
                ({{ detail.application.flightTimeFrom }}
                <template v-if="detail.application.flightTimeTo">
                  تا {{ detail.application.flightTimeTo }} </template
                >)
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
              {{ detail.application.drone.model }}
              <span class="text-gray-500">— {{ detail.application.drone.serialNumber }}</span>
            </p>
          </div>
          <div v-if="detail.application.description" class="sm:col-span-2">
            <p class="text-gray-400 mb-1">توضیحات</p>
            <p class="text-gray-800 leading-relaxed">{{ detail.application.description }}</p>
          </div>
        </div>
      </div>

      <!-- محدوده پرواز -->
      <div v-if="detail.application.flightArea" class="bg-white rounded-xl shadow p-6">
        <h2 class="font-bold text-gray-800 mb-4">محدوده پرواز</h2>
        <FlightAreaMap :model-value="detail.application.flightArea.geometry" :read-only="true" />
      </div>

      <!-- نتیجه بررسی قبلی -->
      <div
        v-if="detail.dispatch.status === 'APPROVED' || detail.dispatch.status === 'REJECTED'"
        class="bg-white rounded-xl shadow p-6"
      >
        <h2 class="font-bold text-gray-800 mb-3">نتیجه بررسی</h2>
        <div
          v-if="detail.dispatch.status === 'APPROVED'"
          class="text-sm text-green-700 bg-green-50 rounded-lg p-3"
        >
          این درخواست توسط شرکت شما تأیید شده است.
          <template v-if="detail.application.approvedCompany">
            (شرکت تأییدکننده: {{ detail.application.approvedCompany.name }})
          </template>
        </div>
        <div v-else class="text-sm text-red-700 bg-red-50 rounded-lg p-3">
          این درخواست توسط شرکت شما رد شده است.
          <template v-if="detail.dispatch.reviewNote">
            <br />
            <span class="font-medium">دلیل:</span> {{ detail.dispatch.reviewNote }}
          </template>
        </div>
      </div>

      <div
        v-else-if="detail.dispatch.status === 'CLOSED'"
        class="bg-white rounded-xl shadow p-6 text-sm text-gray-600"
      >
        این درخواست توسط شرکت دیگری تأیید شده و برای شما بسته شده است.
      </div>

      <!-- اکشن‌ها -->
      <div class="bg-white rounded-xl shadow p-6">
        <p v-if="actionMessage" class="text-sm text-green-600 mb-3">{{ actionMessage }}</p>
        <p v-if="actionError" class="text-sm text-red-600 mb-3">{{ actionError }}</p>

        <p v-if="!isCompanyActive" class="text-sm text-amber-700 bg-amber-50 rounded-lg p-3 mb-3">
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

        <div v-if="canAct" class="flex flex-wrap items-center gap-3">
          <button
            type="button"
            @click="handleApprove"
            :disabled="acting"
            class="inline-flex items-center gap-1.5 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded-lg px-4 py-2.5 text-sm font-medium transition"
          >
            <CheckCircle2 :size="16" />
            تأیید درخواست
          </button>
          <button
            type="button"
            @click="openRejectModal"
            :disabled="acting"
            class="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-lg px-4 py-2.5 text-sm font-medium transition"
          >
            <XCircle :size="16" />
            رد درخواست
          </button>
        </div>

        <p
          v-else-if="
            isCompanyActive &&
            detail.dispatch.status !== 'PENDING' &&
            detail.dispatch.status !== 'VIEWED'
          "
          class="text-sm text-gray-500"
        >
          این درخواست قبلاً توسط شرکت شما بررسی شده است.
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
          class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-400 text-sm"
        ></textarea>
        <p v-if="actionError" class="text-sm text-red-600 mt-2">{{ actionError }}</p>
        <div class="flex items-center gap-3 mt-4">
          <button
            type="button"
            @click="confirmReject"
            :disabled="acting"
            class="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-lg px-4 py-2 text-sm font-medium transition"
          >
            {{ acting ? 'در حال ثبت...' : 'ثبت رد درخواست' }}
          </button>
          <button
            type="button"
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
