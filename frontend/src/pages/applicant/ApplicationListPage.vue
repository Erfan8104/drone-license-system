<script setup lang="ts">
import ApplicationStatusBadge from '@/components/ApplicationStatusBadge.vue';
import ApplicantLayout from '@/layouts/ApplicantLayout.vue';
import { useApplicationsStore } from '@/stores/applications.store';
import * as applicationsService from '@/services/applications.service';
import * as usersService from '@/services/users.service';
import { ACTIVITY_TYPE_LABELS } from '@/types/application';
import { downloadApplicationPdf } from '@/utils/applicationPdf';
import { Download, FilePlus, Trash2 } from 'lucide-vue-next';
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';

const applicationsStore = useApplicationsStore();
const router = useRouter();

const checkingProfile = ref(false);
const showIncompleteProfileAlert = ref(false);
const exportingApplicationId = ref<string | null>(null);

onMounted(() => {
  applicationsStore.fetchApplications();
});

/**
 * بررسی می‌کند که پروفایل متقاضی تکمیل شده باشد.
 * فیلدهای الزامی برای شروع یک درخواست جدید:
 * کد ملی، شهر، آدرس و کد پستی.
 */
function isProfileComplete(
  profile: {
    nationalId?: string | null;
    city?: string | null;
    address?: string | null;
    postalCode?: string | null;
  } | null,
): boolean {
  if (!profile) return false;

  return (
    !!profile.nationalId?.trim() &&
    !!profile.city?.trim() &&
    !!profile.address?.trim() &&
    !!profile.postalCode?.trim()
  );
}

async function handleNewApplication() {
  if (checkingProfile.value) return;

  checkingProfile.value = true;
  showIncompleteProfileAlert.value = false;

  try {
    const data = await usersService.getMyProfile();

    if (isProfileComplete(data.profile)) {
      router.push('/applications/new');
    } else {
      showIncompleteProfileAlert.value = true;
    }
  } catch {
    // در صورت بروز خطا در دریافت پروفایل، به کاربر اجازه می‌دهیم
    // مستقیماً وارد فرم شود؛ اعتبارسنجی نهایی سمت سرور هم انجام می‌شود.
    router.push('/applications/new');
  } finally {
    checkingProfile.value = false;
  }
}

function goToProfile() {
  router.push('/profile');
}

async function handleDelete(id: string) {
  if (!confirm('آیا از حذف این درخواست مطمئن هستید؟')) return;
  await applicationsStore.removeApplication(id);
}

async function handleExportPdf(id: string) {
  if (exportingApplicationId.value) return;

  exportingApplicationId.value = id;
  try {
    const application = await applicationsService.getApplication(id);
    await downloadApplicationPdf(application);
  } catch {
    alert('ساخت فایل PDF با خطا مواجه شد. لطفاً دوباره تلاش کنید.');
  } finally {
    exportingApplicationId.value = null;
  }
}

function formatDate(value: string | null) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('fa-IR');
}
</script>

<template>
  <ApplicantLayout>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-xl font-bold text-gray-800">درخواست‌های مجوز</h1>

      <button
        type="button"
        :disabled="checkingProfile"
        @click="handleNewApplication"
        class="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-60 disabled:cursor-not-allowed text-white rounded-lg px-4 py-2 text-sm font-medium transition"
      >
        <FilePlus :size="18" />
        {{ checkingProfile ? 'در حال بررسی...' : 'درخواست جدید' }}
      </button>
    </div>

    <!-- هشدار تکمیل‌نبودن پروفایل -->
    <div
      v-if="showIncompleteProfileAlert"
      class="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
    >
      <div class="flex items-start justify-between gap-4">
        <div>
          <p class="font-semibold">پروفایل شما تکمیل نشده است</p>
          <p class="mt-1 text-xs leading-6 text-amber-700">
            برای ثبت درخواست جدید، ابتدا باید کد ملی، شهر، آدرس و کد پستی خود را در بخش پروفایل
            تکمیل کنید.
          </p>
        </div>

        <button
          type="button"
          @click="goToProfile"
          class="shrink-0 rounded-lg bg-amber-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-amber-700"
        >
          تکمیل پروفایل
        </button>
      </div>
    </div>

    <div v-if="applicationsStore.loading" class="text-gray-500 text-sm">در حال بارگذاری...</div>

    <div
      v-else-if="applicationsStore.applications.length === 0"
      class="bg-white rounded-xl shadow p-10 text-center text-gray-400"
    >
      هنوز هیچ درخواستی ثبت نکرده‌اید.
    </div>

    <div v-else class="bg-white rounded-xl shadow divide-y divide-gray-100">
      <div
        v-for="app in applicationsStore.applications"
        :key="app.id"
        class="p-4 flex items-center justify-between hover:bg-gray-50 transition"
      >
        <RouterLink :to="`/applications/${app.id}`" class="flex-1">
          <div class="flex items-center gap-3">
            <span class="font-medium text-gray-800">
              {{ app.activityType ? ACTIVITY_TYPE_LABELS[app.activityType] : 'بدون نوع فعالیت' }}
            </span>
            <ApplicationStatusBadge :status="app.status" />
          </div>
          <p class="text-sm text-gray-400 mt-1">
            پهپاد: {{ app.drone?.model ?? '—' }} · تاریخ پرواز: {{ formatDate(app.flightDate) }}
          </p>
        </RouterLink>

        <button
          type="button"
          :disabled="exportingApplicationId === app.id"
          @click="handleExportPdf(app.id)"
          class="flex items-center gap-1.5 rounded-lg border border-primary-100 px-3 py-2 text-xs font-medium text-primary-700 transition hover:bg-primary-50 disabled:cursor-not-allowed disabled:opacity-60 mr-2"
          title="دانلود PDF فرم"
        >
          <Download :size="16" />
          {{ exportingApplicationId === app.id ? 'در حال ساخت...' : 'خروجی PDF' }}
        </button>

        <button
          v-if="app.status === 'DRAFT'"
          @click="handleDelete(app.id)"
          class="text-gray-400 hover:text-red-600 transition mr-2"
          title="حذف"
        >
          <Trash2 :size="18" />
        </button>
      </div>
    </div>
  </ApplicantLayout>
</template>
