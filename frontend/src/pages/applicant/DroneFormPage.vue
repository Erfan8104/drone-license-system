<script setup lang="ts">
import ApplicantLayout from '@/layouts/ApplicantLayout.vue';
import * as dronesService from '@/services/drones.service';
import { useDronesStore } from '@/stores/drones.store';
import { DRONE_TYPE_LABELS, type DroneImage, type DroneType } from '@/types/drone';
import { AlertCircle, Camera, ScanLine, Trash2 } from 'lucide-vue-next';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();
const dronesStore = useDronesStore();

const droneId = route.params.id as string | undefined;
const isEdit = !!droneId;

const droneTypeOptions = Object.entries(DRONE_TYPE_LABELS) as [DroneType, string][];

const form = reactive({
  droneType: '' as DroneType | '',
  model: '',
  serialNumber: '',
  registrationNumber: '',
  manufacturer: '',
  weightG: null as number | null,
  maxAltitudeM: null as number | null,
  rangeKm: null as number | null,
});

// تصاویر
const serialImageFile = ref<File | null>(null);
const overallImageFile = ref<File | null>(null);
const propellerImageFiles = ref<File[]>([]);

const serialImagePreview = ref<string | null>(null);
const overallImagePreview = ref<string | null>(null);
const propellerImagePreviews = ref<string[]>([]);

const existingImages = ref<DroneImage[]>([]);

const submitting = ref(false);
const loading = ref(isEdit);
const errorMessage = ref('');
const attemptedSubmit = ref(false); // بعد از اولین تلاش ناموفق، فیلدهای ناقص قرمز می‌شوند

function resolveUrl(url: string) {
  return dronesService.resolveAssetUrl(url);
}

function onSerialImageChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0] ?? null;
  serialImageFile.value = file;
  serialImagePreview.value = file ? URL.createObjectURL(file) : null;
}

function onOverallImageChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0] ?? null;
  overallImageFile.value = file;
  overallImagePreview.value = file ? URL.createObjectURL(file) : null;
}

function onPropellerImagesChange(e: Event) {
  const files = Array.from((e.target as HTMLInputElement).files ?? []);
  propellerImageFiles.value = files;
  propellerImagePreviews.value = files.map((f) => URL.createObjectURL(f));
}

async function handleDeleteExistingImage(imageId: string) {
  if (!droneId) return;
  if (!confirm('این تصویر حذف شود؟')) return;
  try {
    await dronesStore.removeDroneImage(droneId, imageId);
    existingImages.value = existingImages.value.filter((img) => img.id !== imageId);
  } catch (err: any) {
    alert(err?.response?.data?.error?.message ?? 'حذف تصویر با خطا مواجه شد.');
  }
}

function existingImagesByType(type: DroneImage['type']) {
  return existingImages.value.filter((img) => img.type === type);
}

// --- اعتبارسنجی فیلدهای ضروری ---
const hasSerialImage = computed(
  () => !!serialImageFile.value || existingImagesByType('SERIAL_LABEL').length > 0,
);
const hasOverallImage = computed(
  () => !!overallImageFile.value || existingImagesByType('OVERALL').length > 0,
);
const hasPropellerImage = computed(
  () => propellerImageFiles.value.length > 0 || existingImagesByType('PROPELLER').length > 0,
);

const fieldErrors = computed(() => ({
  droneType: !form.droneType,
  model: !form.model.trim(),
  serialNumber: !form.serialNumber.trim(),
  manufacturer: !form.manufacturer.trim(),
  weightG: form.weightG === null || form.weightG <= 0,
  maxAltitudeM: form.maxAltitudeM === null || form.maxAltitudeM <= 0,
  serialImage: !hasSerialImage.value,
  overallImage: !hasOverallImage.value,
  propellerImage: !hasPropellerImage.value,
}));

const isFormValid = computed(() => Object.values(fieldErrors.value).every((hasError) => !hasError));

function showFieldError(field: keyof typeof fieldErrors.value) {
  return attemptedSubmit.value && fieldErrors.value[field];
}

onMounted(async () => {
  if (isEdit && droneId) {
    try {
      const drone = await dronesService.getDrone(droneId);
      form.droneType = drone.droneType;
      form.model = drone.model;
      form.serialNumber = drone.serialNumber;
      form.registrationNumber = drone.registrationNumber ?? '';
      form.manufacturer = drone.manufacturer;
      form.weightG = Math.round(drone.weightKg * 1000);
      form.maxAltitudeM = drone.maxAltitudeM;
      form.rangeKm = drone.rangeKm ?? null;
      existingImages.value = drone.images;
    } catch {
      errorMessage.value = 'دریافت اطلاعات پهپاد با خطا مواجه شد.';
    } finally {
      loading.value = false;
    }
  }
});

async function handleSubmit() {
  attemptedSubmit.value = true;
  errorMessage.value = '';

  if (!isFormValid.value) {
    errorMessage.value = 'لطفاً تمام فیلدهای الزامی را کامل کنید.';
    // اسکرول به بالای فرم تا پیام خطا دیده شود
    document.getElementById('drone-form-top')?.scrollIntoView({ behavior: 'smooth' });
    return;
  }

  submitting.value = true;
  try {
    const payload: dronesService.DroneFormInput = {
      droneType: form.droneType as DroneType,
      model: form.model,
      serialNumber: form.serialNumber,
      registrationNumber: form.registrationNumber || undefined,
      manufacturer: form.manufacturer,
      weightKg: (form.weightG as number) / 1000,
      maxAltitudeM: form.maxAltitudeM as number,
      rangeKm: form.rangeKm || undefined,
      serialImage: serialImageFile.value,
      overallImage: overallImageFile.value,
      propellerImages: propellerImageFiles.value,
    };

    if (isEdit && droneId) {
      await dronesStore.editDrone(droneId, payload);
    } else {
      await dronesStore.addDrone(payload);
    }
    router.push('/drones');
  } catch (err: any) {
    const details = err?.response?.data?.error?.details;
    errorMessage.value =
      Array.isArray(details) && details.length
        ? details.map((d: any) => d.message).join(' | ')
        : (err?.response?.data?.error?.message ?? 'ذخیره پهپاد با خطا مواجه شد.');
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <ApplicantLayout>
    <div id="drone-form-top" class="max-w-2xl mx-auto bg-white rounded-xl shadow p-6">
      <h1 class="text-lg font-bold text-gray-800 mb-5">
        {{ isEdit ? 'ویرایش پهپاد' : 'ثبت پهپاد جدید' }}
      </h1>

      <div v-if="loading" class="text-center text-gray-400 py-8">در حال بارگذاری...</div>

      <form v-else @submit.prevent="handleSubmit" class="space-y-6" novalidate>
        <!-- مشخصات پهپاد -->
        <div class="border border-gray-200 rounded-lg p-4">
          <h2 class="text-sm font-bold text-gray-700 mb-4">مشخصات پهپاد</h2>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label class="block text-sm mb-1 text-gray-600">نوع پهپاد *</label>
              <select
                v-model="form.droneType"
                class="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                :class="showFieldError('droneType') ? 'border-red-400' : 'border-gray-300'"
              >
                <option value="" disabled>انتخاب کنید</option>
                <option v-for="[value, label] in droneTypeOptions" :key="value" :value="value">
                  {{ label }}
                </option>
              </select>
              <p v-if="showFieldError('droneType')" class="text-xs text-red-500 mt-1">
                این فیلد الزامی است.
              </p>
            </div>

            <div>
              <label class="block text-sm mb-1 text-gray-600">مدل / سریال *</label>
              <input
                v-model="form.model"
                type="text"
                class="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                :class="showFieldError('model') ? 'border-red-400' : 'border-gray-300'"
              />
              <p v-if="showFieldError('model')" class="text-xs text-red-500 mt-1">
                این فیلد الزامی است.
              </p>
            </div>

            <div>
              <label class="block text-sm mb-1 text-gray-600">شماره ثبت (در صورت وجود)</label>
              <input
                v-model="form.registrationNumber"
                type="text"
                class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            <div>
              <label class="block text-sm mb-1 text-gray-600">سازنده *</label>
              <input
                v-model="form.manufacturer"
                type="text"
                class="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                :class="showFieldError('manufacturer') ? 'border-red-400' : 'border-gray-300'"
              />
              <p v-if="showFieldError('manufacturer')" class="text-xs text-red-500 mt-1">
                این فیلد الزامی است.
              </p>
            </div>
            <div>
              <label class="block text-sm mb-1 text-gray-600">شماره سریال *</label>
              <input
                v-model="form.serialNumber"
                type="text"
                class="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                :class="showFieldError('serialNumber') ? 'border-red-400' : 'border-gray-300'"
              />
              <p v-if="showFieldError('serialNumber')" class="text-xs text-red-500 mt-1">
                این فیلد الزامی است.
              </p>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
            <div>
              <label class="block text-sm mb-1 text-gray-600">وزن پهپاد (گرم) *</label>
              <input
                v-model.number="form.weightG"
                type="number"
                min="1"
                class="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                :class="showFieldError('weightG') ? 'border-red-400' : 'border-gray-300'"
              />
              <p v-if="showFieldError('weightG')" class="text-xs text-red-500 mt-1">
                این فیلد الزامی است.
              </p>
            </div>
            <div>
              <label class="block text-sm mb-1 text-gray-600">حداکثر ارتفاع پرواز (متر) *</label>
              <input
                v-model.number="form.maxAltitudeM"
                type="number"
                min="1"
                class="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                :class="showFieldError('maxAltitudeM') ? 'border-red-400' : 'border-gray-300'"
              />
              <p v-if="showFieldError('maxAltitudeM')" class="text-xs text-red-500 mt-1">
                این فیلد الزامی است.
              </p>
            </div>
            <div>
              <label class="block text-sm mb-1 text-gray-600">برد عملیاتی (کیلومتر)</label>
              <input
                v-model.number="form.rangeKm"
                type="number"
                min="0"
                step="0.1"
                class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>
        </div>

        <!-- تصاویر پهپاد -->
        <div class="border border-gray-200 rounded-lg p-4">
          <h2 class="text-sm font-bold text-gray-700 mb-1">تصاویر پهپاد *</h2>
          <p class="text-xs text-gray-400 mb-4">
            عکس واضح از پهپاد از زوایای مختلف (حداکثر ۵ مگابایت برای هر تصویر)
          </p>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <!-- شماره سریال -->
            <div>
              <label
                class="flex flex-col items-center justify-center gap-2 border-2 border-dashed rounded-lg h-32 cursor-pointer hover:border-primary-500 transition overflow-hidden"
                :class="showFieldError('serialImage') ? 'border-red-400' : 'border-gray-300'"
              >
                <img
                  v-if="serialImagePreview"
                  :src="serialImagePreview"
                  class="w-full h-full object-cover"
                />
                <template v-else>
                  <ScanLine :size="26" class="text-gray-400" />
                  <span class="text-xs text-gray-500 text-center px-2"
                    >بارگذاری عکس سریال دستگاه (برچسب)</span
                  >
                </template>
                <input type="file" accept="image/*" class="hidden" @change="onSerialImageChange" />
              </label>
              <p v-if="showFieldError('serialImage')" class="text-xs text-red-500 mt-1">
                آپلود این تصویر الزامی است.
              </p>
              <div
                v-if="existingImagesByType('SERIAL_LABEL').length"
                class="flex flex-wrap gap-2 mt-2"
              >
                <div
                  v-for="img in existingImagesByType('SERIAL_LABEL')"
                  :key="img.id"
                  class="relative w-14 h-14 rounded overflow-hidden border border-gray-200"
                >
                  <img :src="resolveUrl(img.url)" class="w-full h-full object-cover" />
                  <button
                    type="button"
                    @click="handleDeleteExistingImage(img.id)"
                    class="absolute top-0.5 right-0.5 bg-white/90 rounded-full p-0.5 text-red-500"
                  >
                    <Trash2 :size="12" />
                  </button>
                </div>
              </div>
            </div>

            <!-- پره‌ها -->
            <div>
              <label
                class="flex flex-col items-center justify-center gap-2 border-2 border-dashed rounded-lg h-32 cursor-pointer hover:border-primary-500 transition overflow-hidden"
                :class="showFieldError('propellerImage') ? 'border-red-400' : 'border-gray-300'"
              >
                <div v-if="propellerImagePreviews.length" class="flex w-full h-full">
                  <img
                    v-for="(src, i) in propellerImagePreviews.slice(0, 2)"
                    :key="i"
                    :src="src"
                    class="w-1/2 h-full object-cover"
                  />
                </div>
                <template v-else>
                  <Camera :size="26" class="text-gray-400" />
                  <span class="text-xs text-gray-500 text-center px-2"
                    >بارگذاری عکس پره‌ها (جزئیات)</span
                  >
                </template>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  class="hidden"
                  @change="onPropellerImagesChange"
                />
              </label>
              <p v-if="showFieldError('propellerImage')" class="text-xs text-red-500 mt-1">
                آپلود این تصویر الزامی است.
              </p>
              <div
                v-if="existingImagesByType('PROPELLER').length"
                class="flex flex-wrap gap-2 mt-2"
              >
                <div
                  v-for="img in existingImagesByType('PROPELLER')"
                  :key="img.id"
                  class="relative w-14 h-14 rounded overflow-hidden border border-gray-200"
                >
                  <img :src="resolveUrl(img.url)" class="w-full h-full object-cover" />
                  <button
                    type="button"
                    @click="handleDeleteExistingImage(img.id)"
                    class="absolute top-0.5 right-0.5 bg-white/90 rounded-full p-0.5 text-red-500"
                  >
                    <Trash2 :size="12" />
                  </button>
                </div>
              </div>
            </div>

            <!-- نمای کلی -->
            <div>
              <label
                class="flex flex-col items-center justify-center gap-2 border-2 border-dashed rounded-lg h-32 cursor-pointer hover:border-primary-500 transition overflow-hidden"
                :class="showFieldError('overallImage') ? 'border-red-400' : 'border-gray-300'"
              >
                <img
                  v-if="overallImagePreview"
                  :src="overallImagePreview"
                  class="w-full h-full object-cover"
                />
                <template v-else>
                  <Camera :size="26" class="text-gray-400" />
                  <span class="text-xs text-gray-500 text-center px-2"
                    >بارگذاری عکس پهپاد (نمای کلی)</span
                  >
                </template>
                <input type="file" accept="image/*" class="hidden" @change="onOverallImageChange" />
              </label>
              <p v-if="showFieldError('overallImage')" class="text-xs text-red-500 mt-1">
                آپلود این تصویر الزامی است.
              </p>
              <div v-if="existingImagesByType('OVERALL').length" class="flex flex-wrap gap-2 mt-2">
                <div
                  v-for="img in existingImagesByType('OVERALL')"
                  :key="img.id"
                  class="relative w-14 h-14 rounded overflow-hidden border border-gray-200"
                >
                  <img :src="resolveUrl(img.url)" class="w-full h-full object-cover" />
                  <button
                    type="button"
                    @click="handleDeleteExistingImage(img.id)"
                    class="absolute top-0.5 right-0.5 bg-white/90 rounded-full p-0.5 text-red-500"
                  >
                    <Trash2 :size="12" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          v-if="errorMessage"
          class="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-3 py-2"
        >
          <AlertCircle :size="16" class="shrink-0" />
          <span>{{ errorMessage }}</span>
        </div>

        <div class="flex gap-3 pt-2">
          <button
            type="submit"
            :disabled="submitting"
            class="flex-1 bg-primary-600 hover:bg-primary-700 disabled:opacity-60 text-white rounded-lg py-2 font-medium transition"
          >
            {{ submitting ? 'در حال ذخیره...' : 'ذخیره' }}
          </button>
          <button
            type="button"
            @click="router.push('/drones')"
            class="px-5 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 transition"
          >
            انصراف
          </button>
        </div>
      </form>
    </div>
  </ApplicantLayout>
</template>
