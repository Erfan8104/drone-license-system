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
  manufacturer: '',
  serialNumber: '',
  bodySerialNumber: '',
  controllerSerialNumber: '',
  registrationNumber: '',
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
const attemptedSubmit = ref(false);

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
  propellerImagePreviews.value = files.map((file) => URL.createObjectURL(file));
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

// --------------------------------------------------
// اعتبارسنجی
// --------------------------------------------------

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
  bodySerialNumber: !form.bodySerialNumber.trim(),
  controllerSerialNumber: !form.controllerSerialNumber.trim(),
  manufacturer: !form.manufacturer.trim(),

  // این دو فیلد اختیاری هستند.
  // فقط اگر مقدار وارد شده باشد باید بزرگ‌تر از صفر باشند.
  weightG: form.weightG !== null && form.weightG <= 0,
  maxAltitudeM: form.maxAltitudeM !== null && form.maxAltitudeM <= 0,

  serialImage: !hasSerialImage.value,
  overallImage: !hasOverallImage.value,
  propellerImage: !hasPropellerImage.value,
}));

const isFormValid = computed(() => Object.values(fieldErrors.value).every((hasError) => !hasError));

function showFieldError(field: keyof typeof fieldErrors.value) {
  return attemptedSubmit.value && fieldErrors.value[field];
}

// --------------------------------------------------
// دریافت اطلاعات در حالت ویرایش
// --------------------------------------------------

onMounted(async () => {
  if (isEdit && droneId) {
    try {
      const drone = await dronesService.getDrone(droneId);

      form.droneType = drone.droneType;
      form.model = drone.model;
      form.manufacturer = drone.manufacturer;
      form.serialNumber = drone.serialNumber || '';
      form.bodySerialNumber = drone.bodySerialNumber || '';
      form.controllerSerialNumber = drone.controllerSerialNumber || '';
      form.registrationNumber = drone.registrationNumber ?? '';

      form.weightG = drone.weightKg ? Math.round(drone.weightKg * 1000) : null;

      form.maxAltitudeM = drone.maxAltitudeM ?? null;
      form.rangeKm = drone.rangeKm ?? null;

      existingImages.value = drone.images;
    } catch {
      errorMessage.value = 'دریافت اطلاعات پهپاد با خطا مواجه شد.';
    } finally {
      loading.value = false;
    }
  }
});

// --------------------------------------------------
// ارسال فرم
// --------------------------------------------------

async function handleSubmit() {
  attemptedSubmit.value = true;
  errorMessage.value = '';

  if (!isFormValid.value) {
    errorMessage.value = 'لطفاً تمام فیلدهای الزامی را کامل کنید.';

    document.getElementById('drone-form-top')?.scrollIntoView({ behavior: 'smooth' });

    return;
  }

  submitting.value = true;

  try {
    const payload: dronesService.DroneFormInput = {
      droneType: form.droneType as DroneType,
      model: form.model,
      manufacturer: form.manufacturer,
      serialNumber: form.serialNumber,
      bodySerialNumber: form.bodySerialNumber,
      controllerSerialNumber: form.controllerSerialNumber,

      registrationNumber: form.registrationNumber || undefined,

      weightKg: form.weightG !== null ? form.weightG / 1000 : undefined,

      maxAltitudeM: form.maxAltitudeM !== null ? form.maxAltitudeM : undefined,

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

          <!-- نوع، مدل، سازنده -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <!-- نوع پهپاد -->
            <div>
              <label class="block text-sm mb-1 text-gray-600"> نوع پهپاد * </label>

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

            <!-- مدل -->
            <div>
              <label class="block text-sm mb-1 text-gray-600"> مدل * </label>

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

            <!-- سازنده -->
            <div>
              <label class="block text-sm mb-1 text-gray-600"> سازنده / شرکت سازنده * </label>

              <input
                v-model="form.manufacturer"
                type="text"
                placeholder="مثلاً DJI"
                class="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                :class="showFieldError('manufacturer') ? 'border-red-400' : 'border-gray-300'"
              />

              <p v-if="showFieldError('manufacturer')" class="text-xs text-red-500 mt-1">
                نام سازنده الزامی است.
              </p>
            </div>
          </div>

          <!-- سریال‌ها -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
            <!-- سریال بدنه -->
            <div>
              <label class="block text-sm mb-1 text-gray-600"> شماره سریال بدنه * </label>

              <input
                v-model="form.bodySerialNumber"
                type="text"
                class="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                :class="showFieldError('bodySerialNumber') ? 'border-red-400' : 'border-gray-300'"
              />

              <p v-if="showFieldError('bodySerialNumber')" class="text-xs text-red-500 mt-1">
                این فیلد الزامی است.
              </p>
            </div>

            <!-- سریال کنترلر -->
            <div>
              <label class="block text-sm mb-1 text-gray-600"> شماره سریال کنترلر * </label>

              <input
                v-model="form.controllerSerialNumber"
                type="text"
                class="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                :class="
                  showFieldError('controllerSerialNumber') ? 'border-red-400' : 'border-gray-300'
                "
              />

              <p v-if="showFieldError('controllerSerialNumber')" class="text-xs text-red-500 mt-1">
                این فیلد الزامی است.
              </p>
            </div>

            <!-- سریال اصلی -->
            <div>
              <label class="block text-sm mb-1 text-gray-600">
                شماره سریال اصلی(سریال پلاک) *
              </label>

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

          <!-- پلاک، وزن، ارتفاع، برد -->
          <div class="grid grid-cols-1 sm:grid-cols-4 gap-4 mt-4">
            <!-- شماره پلاک -->
            <div>
              <label class="block text-sm mb-1 text-gray-600"> شماره پلاک *</label>

              <input
                v-model="form.registrationNumber"
                type="text"
                placeholder=""
                class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <!-- وزن -->
            <div>
              <label class="block text-sm mb-1 text-gray-600"> وزن (گرم) </label>

              <input
                v-model.number="form.weightG"
                type="number"
                min="1"
                placeholder="مثلاً 3000"
                class="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                :class="showFieldError('weightG') ? 'border-red-400' : 'border-gray-300'"
              />

              <p v-if="showFieldError('weightG')" class="text-xs text-red-500 mt-1">
                وزن باید بیشتر از صفر باشد.
              </p>
            </div>

            <!-- ارتفاع -->
            <div>
              <label class="block text-sm mb-1 text-gray-600"> حداکثر ارتفاع (متر) </label>

              <input
                v-model.number="form.maxAltitudeM"
                type="number"
                min="1"
                placeholder="مثلاً 120"
                class="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                :class="showFieldError('maxAltitudeM') ? 'border-red-400' : 'border-gray-300'"
              />

              <p v-if="showFieldError('maxAltitudeM')" class="text-xs text-red-500 mt-1">
                ارتفاع باید بیشتر از صفر باشد.
              </p>
            </div>

            <!-- برد -->
            <div>
              <label class="block text-sm mb-1 text-gray-600"> برد (کیلومتر) </label>

              <input
                v-model.number="form.rangeKm"
                type="number"
                min="0"
                step="0.1"
                placeholder="مثلاً 5"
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
            <!-- تصویر پلاک -->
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

                  <span class="text-xs text-gray-500 text-center px-2"> تصویر پلاک پهپاد </span>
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

            <!-- تصویر بدنه -->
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

                  <span class="text-xs text-gray-500 text-center px-2"> تصویر بدنه پهپاد </span>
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

            <!-- تصویر کنترلر -->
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

                  <span class="text-xs text-gray-500 text-center px-2"> تصویر کنترلر </span>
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

        <!-- خطا -->
        <div
          v-if="errorMessage"
          class="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-3 py-2"
        >
          <AlertCircle :size="16" class="shrink-0" />

          <span>{{ errorMessage }}</span>
        </div>

        <!-- دکمه‌ها -->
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
