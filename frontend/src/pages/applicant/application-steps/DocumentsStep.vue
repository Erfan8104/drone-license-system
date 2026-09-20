<script setup lang="ts">
import { computed, reactive } from 'vue';
import ApplicationStepHeader from '@/components/application/ApplicationStepHeader.vue';

export interface ApplicationDocument {
  id?: string;
  name: string;
  description?: string;
  fileName?: string;
  fileUrl?: string;
  required?: boolean;
  uploaded?: boolean;
  file?: File;
  organizationName?: string;
}

const props = withDefaults(
  defineProps<{
    documents?: ApplicationDocument[];
    readOnly?: boolean;
  }>(),
  {
    documents: () => [],
    readOnly: false,
  },
);

const emit = defineEmits<{
  (e: 'upload', document: ApplicationDocument): void;
  (e: 'remove', document: ApplicationDocument): void;
  (e: 'update-organization', document: ApplicationDocument, value: string): void;
}>();

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // ۵ مگابایت

/**
 * پیام خطای حجم فایل، به‌ازای هر مدرک به‌صورت جداگانه نگه‌داری می‌شود
 * تا خطای یک مدرک روی بقیه تأثیر نگذارد.
 */
const fileSizeErrors = reactive<Record<string, string>>({});

const requiredDocuments = computed(() =>
  props.documents.filter((document) => document.required !== false),
);

const uploadedCount = computed(
  () => props.documents.filter((document) => document.uploaded).length,
);

const allRequiredUploaded = computed(() =>
  requiredDocuments.value.every((document) => document.uploaded),
);

function documentKey(document: ApplicationDocument) {
  return document.id ?? document.name;
}

function formatFileSize(bytes: number) {
  const mb = bytes / (1024 * 1024);

  return `${mb.toFixed(1)} مگابایت`;
}

function handleFileChange(event: Event, document: ApplicationDocument) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];

  const key = documentKey(document);

  if (!file) return;

  if (file.size > MAX_FILE_SIZE_BYTES) {
    fileSizeErrors[key] = `حجم فایل انتخاب‌شده (${formatFileSize(
      file.size,
    )}) بیشتر از حد مجاز است. حداکثر حجم مجاز ۵ مگابایت است.`;

    input.value = '';

    return;
  }

  delete fileSizeErrors[key];

  emit('upload', {
    ...document,
    fileName: file.name,
    file,
  });

  input.value = '';
}

function getDocumentStatus(document: ApplicationDocument) {
  if (document.uploaded) {
    return {
      text: 'بارگذاری شده',
      class: 'bg-green-50 text-green-700',
    };
  }

  if (document.required !== false) {
    return {
      text: 'الزامی',
      class: 'bg-red-50 text-red-700',
    };
  }

  return {
    text: 'اختیاری',
    class: 'bg-gray-100 text-gray-600',
  };
}
</script>

<template>
  <div dir="rtl">
    <ApplicationStepHeader
      :step="2"
      title="مدارک مورد نیاز"
      description="مدارک مورد نیاز درخواست را بارگذاری کنید."
    />

    <!-- وضعیت مدارک -->
    <div class="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div class="rounded-xl border border-gray-200 bg-white p-4">
        <p class="text-xs text-gray-500">تعداد مدارک</p>

        <p class="mt-1 text-xl font-bold text-gray-800">
          {{ documents.length }}
        </p>
      </div>

      <div class="rounded-xl border border-gray-200 bg-white p-4">
        <p class="text-xs text-gray-500">بارگذاری شده</p>

        <p class="mt-1 text-xl font-bold text-green-600">
          {{ uploadedCount }}
        </p>
      </div>

      <div class="rounded-xl border border-gray-200 bg-white p-4">
        <p class="text-xs text-gray-500">وضعیت</p>

        <p
          class="mt-1 text-sm font-semibold"
          :class="allRequiredUploaded ? 'text-green-600' : 'text-amber-600'"
        >
          {{ allRequiredUploaded ? 'مدارک کامل است' : 'مدارک ناقص است' }}
        </p>
      </div>
    </div>

    <!-- راهنما -->
    <div class="mb-5 rounded-xl border border-blue-100 bg-blue-50 px-4 py-4">
      <div class="flex items-start gap-3">
        <div class="mt-0.5 shrink-0 text-blue-600">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            class="h-5 w-5"
          >
            <circle cx="12" cy="12" r="9" />

            <path stroke-linecap="round" d="M12 11v5" />

            <path stroke-linecap="round" d="M12 8h.01" />
          </svg>
        </div>

        <div>
          <p class="text-sm font-semibold text-blue-800">نکات بارگذاری مدارک</p>

          <p class="mt-1 text-xs leading-6 text-blue-700">
            فایل‌ها باید خوانا باشند و محتوای مدرک به‌صورت کامل قابل مشاهده باشد. حداکثر حجم مجاز
            برای هر فایل ۵ مگابایت است.
          </p>
        </div>
      </div>
    </div>

    <!-- لیست مدارک -->
    <div v-if="documents.length" class="space-y-3">
      <div
        v-for="document in documents"
        :key="documentKey(document)"
        class="rounded-xl border border-gray-200 bg-white p-4 transition"
        :class="document.uploaded ? 'border-green-200' : ''"
      >
        <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <!-- اطلاعات مدرک -->
          <div class="flex min-w-0 items-start gap-3">
            <div
              class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
              :class="
                document.uploaded ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500'
              "
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                class="h-5 w-5"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"
                />

                <path stroke-linecap="round" stroke-linejoin="round" d="M14 3v6h6" />
              </svg>
            </div>

            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <h3 class="text-sm font-semibold text-gray-800">
                  {{ document.name }}
                </h3>

                <span
                  class="rounded-full px-2 py-0.5 text-[11px] font-medium"
                  :class="getDocumentStatus(document).class"
                >
                  {{ getDocumentStatus(document).text }}
                </span>
              </div>

              <p v-if="document.description" class="mt-1 text-xs leading-5 text-gray-500">
                {{ document.description }}
              </p>

              <p v-if="document.fileName" class="mt-2 truncate text-xs text-gray-600">
                فایل:
                {{ document.fileName }}
              </p>

              <div v-if="document.id === 'permit-document'" class="mt-3">
                <label
                  class="text-xs font-medium text-gray-700"
                  :for="`${documentKey(document)}-organization`"
                >
                  نام ارگان مرتبط با مجوز
                </label>
                <input
                  :id="`${documentKey(document)}-organization`"
                  :value="document.organizationName ?? ''"
                  type="text"
                  :disabled="readOnly"
                  placeholder="نام ارگان را وارد کنید"
                  class="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100 disabled:bg-gray-50"
                  @input="
                    emit('update-organization', document, ($event.target as HTMLInputElement).value)
                  "
                />
              </div>

              <!-- خطای حجم فایل -->
              <p
                v-if="fileSizeErrors[documentKey(document)]"
                class="mt-2 text-xs font-medium text-red-600"
              >
                {{ fileSizeErrors[documentKey(document)] }}
              </p>
            </div>
          </div>

          <!-- عملیات -->
          <div v-if="!readOnly" class="flex shrink-0 items-center gap-2">
            <!-- مشاهده فایل -->
            <a
              v-if="document.uploaded && document.fileUrl"
              :href="document.fileUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-50"
            >
              مشاهده
            </a>

            <!-- حذف -->
            <button
              v-if="document.uploaded"
              type="button"
              class="rounded-lg border border-red-100 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50"
              @click="emit('remove', document)"
            >
              حذف
            </button>

            <!-- انتخاب فایل -->
            <label
              class="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-700"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                class="h-4 w-4"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 16V4" />

                <path stroke-linecap="round" stroke-linejoin="round" d="m7 9 5-5 5 5" />

                <path stroke-linecap="round" stroke-linejoin="round" d="M5 20h14" />
              </svg>

              {{ document.uploaded ? 'تغییر فایل' : 'انتخاب فایل' }}

              <input
                type="file"
                class="hidden"
                accept=".pdf,.jpg,.jpeg,.png"
                @change="handleFileChange($event, document)"
              />
            </label>
          </div>
        </div>
      </div>
    </div>

    <!-- بدون مدرک -->
    <div
      v-else
      class="rounded-xl border border-dashed border-gray-300 bg-gray-50 px-5 py-10 text-center"
    >
      <div
        class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          class="h-6 w-6"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"
          />

          <path stroke-linecap="round" stroke-linejoin="round" d="M14 3v6h6" />
        </svg>
      </div>

      <p class="mt-3 text-sm font-medium text-gray-700">مدرکی برای این درخواست تعریف نشده است.</p>

      <p class="mt-1 text-xs text-gray-500">
        در صورت نیاز، مدارک مورد نیاز از سمت سامانه اضافه خواهد شد.
      </p>
    </div>

    <!-- هشدار ناقص بودن -->
    <div
      v-if="documents.length && !allRequiredUploaded"
      class="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3"
    >
      <div class="flex items-start gap-3">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          class="mt-0.5 h-5 w-5 shrink-0 text-amber-600"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M10.3 3.7 2.5 17a2 2 0 0 0 1.7 3h15.6a2 2 0 0 0 1.7-3L13.7 3.7a2 2 0 0 0-3.4 0Z"
          />

          <path stroke-linecap="round" d="M12 9v4" />

          <path stroke-linecap="round" d="M12 16h.01" />
        </svg>

        <p class="text-xs leading-6 text-amber-800">
          برای ادامه، تمام مدارک الزامی باید بارگذاری شوند.
        </p>
      </div>
    </div>
  </div>
</template>
