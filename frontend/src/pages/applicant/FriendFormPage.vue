<script setup lang="ts">
import ApplicantLayout from '@/layouts/ApplicantLayout.vue';
import * as friendsService from '@/services/friends.service';
import { useFriendsStore } from '@/stores/friends.store';
import type { FriendImage } from '@/types/friend';
import { AlertCircle, CreditCard, FileText, Trash2 } from 'lucide-vue-next';
import { computed, onMounted, reactive, ref } from 'vue';
import JalaliDateTimePicker from 'vue3-persian-datetime-picker';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();
const friendsStore = useFriendsStore();

const friendId = route.params.id as string | undefined;
const isEdit = !!friendId;

const form = reactive({
  firstName: '',
  lastName: '',
  nationalId: '',
  birthDate: '',
  phone: '',
  address: '',
});

// تصاویر
const nationalIdImageFile = ref<File | null>(null);
const licenseImageFile = ref<File | null>(null);

const nationalIdImagePreview = ref<string | null>(null);
const licenseImagePreview = ref<string | null>(null);

const existingImages = ref<FriendImage[]>([]);

const submitting = ref(false);
const loading = ref(isEdit);
const errorMessage = ref('');
const attemptedSubmit = ref(false);

function resolveUrl(url: string) {
  return friendsService.resolveAssetUrl(url);
}

function onNationalIdImageChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0] ?? null;

  nationalIdImageFile.value = file;
  nationalIdImagePreview.value = file ? URL.createObjectURL(file) : null;
}

function onLicenseImageChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0] ?? null;

  licenseImageFile.value = file;
  licenseImagePreview.value = file ? URL.createObjectURL(file) : null;
}

async function handleDeleteExistingImage(imageId: string) {
  if (!friendId) return;

  if (!confirm('این تصویر حذف شود؟')) return;

  try {
    await friendsStore.removeFriendImage(friendId, imageId);

    existingImages.value = existingImages.value.filter((img) => img.id !== imageId);
  } catch (err: any) {
    alert(err?.response?.data?.error?.message ?? 'حذف تصویر با خطا مواجه شد.');
  }
}

function existingImagesByType(type: FriendImage['type']) {
  return existingImages.value.filter((img) => img.type === type);
}

// --------------------------------------------------
// اعتبارسنجی
// --------------------------------------------------

const hasNationalIdImage = computed(
  () => !!nationalIdImageFile.value || existingImagesByType('NATIONAL_ID_CARD').length > 0,
);

const hasLicenseImage = computed(
  () => !!licenseImageFile.value || existingImagesByType('LICENSE').length > 0,
);

const NATIONAL_ID_REGEX = /^\d{10}$/;
const PHONE_REGEX = /^09\d{9}$/;

const fieldErrors = computed(() => ({
  firstName: form.firstName.trim().length < 2,
  lastName: form.lastName.trim().length < 2,
  nationalId: !NATIONAL_ID_REGEX.test(form.nationalId.trim()),
  birthDate: !form.birthDate,
  phone: !PHONE_REGEX.test(form.phone.trim()),

  nationalIdImage: !hasNationalIdImage.value,
  licenseImage: !hasLicenseImage.value,
}));

const isFormValid = computed(() => Object.values(fieldErrors.value).every((hasError) => !hasError));

function showFieldError(field: keyof typeof fieldErrors.value) {
  return attemptedSubmit.value && fieldErrors.value[field];
}

// --------------------------------------------------
// دریافت اطلاعات در حالت ویرایش
// --------------------------------------------------

onMounted(async () => {
  if (isEdit && friendId) {
    try {
      const friend = await friendsService.getFriend(friendId);

      form.firstName = friend.firstName;
      form.lastName = friend.lastName;
      form.nationalId = friend.nationalId;
      form.birthDate = friend.birthDate.slice(0, 10);
      form.phone = friend.phone;
      form.address = friend.address ?? '';

      existingImages.value = friend.images;
    } catch {
      errorMessage.value = 'دریافت اطلاعات دوست با خطا مواجه شد.';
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

    document.getElementById('friend-form-top')?.scrollIntoView({ behavior: 'smooth' });

    return;
  }

  submitting.value = true;

  try {
    const payload: friendsService.FriendFormInput = {
      firstName: form.firstName,
      lastName: form.lastName,
      nationalId: form.nationalId,
      birthDate: form.birthDate,
      phone: form.phone,
      address: form.address || undefined,

      nationalIdImage: nationalIdImageFile.value,
      licenseImage: licenseImageFile.value,
    };

    if (isEdit && friendId) {
      await friendsStore.editFriend(friendId, payload);
    } else {
      await friendsStore.addFriend(payload);
    }

    router.push('/friends');
  } catch (err: any) {
    const details = err?.response?.data?.error?.details;

    errorMessage.value =
      Array.isArray(details) && details.length
        ? details.map((d: any) => d.message).join(' | ')
        : (err?.response?.data?.error?.message ?? 'ذخیره دوست با خطا مواجه شد.');
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <ApplicantLayout>
    <div id="friend-form-top" class="max-w-2xl mx-auto bg-white rounded-xl shadow p-6">
      <h1 class="text-lg font-bold text-gray-800 mb-5">
        {{ isEdit ? 'ویرایش هم تیمی' : 'افزودن هم تیمی جدید' }}
      </h1>

      <div v-if="loading" class="text-center text-gray-400 py-8">در حال بارگذاری...</div>

      <form v-else @submit.prevent="handleSubmit" class="space-y-6" novalidate>
        <!-- مشخصات فردی -->
        <div class="border border-gray-200 rounded-lg p-4">
          <h2 class="text-sm font-bold text-gray-700 mb-4">مشخصات فردی *</h2>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <!-- نام -->
            <div>
              <label class="block text-sm mb-1 text-gray-600">نام</label>

              <input
                v-model="form.firstName"
                type="text"
                placeholder="مثلاً علی"
                class="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                :class="showFieldError('firstName') ? 'border-red-400' : 'border-gray-300'"
              />

              <p v-if="showFieldError('firstName')" class="text-xs text-red-500 mt-1">
                نام باید حداقل ۲ کاراکتر باشد.
              </p>
            </div>

            <!-- نام خانوادگی -->
            <div>
              <label class="block text-sm mb-1 text-gray-600">نام خانوادگی</label>

              <input
                v-model="form.lastName"
                type="text"
                placeholder="مثلاً رضایی"
                class="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                :class="showFieldError('lastName') ? 'border-red-400' : 'border-gray-300'"
              />

              <p v-if="showFieldError('lastName')" class="text-xs text-red-500 mt-1">
                نام خانوادگی باید حداقل ۲ کاراکتر باشد.
              </p>
            </div>

            <!-- کد ملی -->
            <div>
              <label class="block text-sm mb-1 text-gray-600">کد ملی</label>

              <input
                v-model="form.nationalId"
                type="text"
                dir="ltr"
                maxlength="10"
                placeholder="۱۰ رقم"
                class="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                :class="showFieldError('nationalId') ? 'border-red-400' : 'border-gray-300'"
              />

              <p v-if="showFieldError('nationalId')" class="text-xs text-red-500 mt-1">
                کد ملی باید ۱۰ رقم باشد.
              </p>
            </div>

            <!-- تاریخ تولد -->
            <!-- تاریخ تولد -->
            <div>
              <label class="block text-sm mb-1 text-gray-600"> تاریخ تولد </label>

              <JalaliDateTimePicker
                :model-value="form.birthDate"
                :locale="'fa'"
                :firstDayOfWeek="6"
                format="YYYY-MM-DD"
                display-format="jYYYY/jMM/jDD"
                class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                @update:model-value="form.birthDate = $event"
              />

              <p v-if="showFieldError('birthDate')" class="text-xs text-red-500 mt-1">
                تاریخ تولد الزامی است.
              </p>
            </div>

            <!-- شماره همراه -->
            <div>
              <label class="block text-sm mb-1 text-gray-600">شماره همراه</label>

              <input
                v-model="form.phone"
                type="text"
                dir="ltr"
                placeholder="09xxxxxxxxx"
                class="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                :class="showFieldError('phone') ? 'border-red-400' : 'border-gray-300'"
              />

              <p v-if="showFieldError('phone')" class="text-xs text-red-500 mt-1">
                شماره همراه معتبر نیست (مثال: 09xxxxxxxxx).
              </p>
            </div>

            <!-- آدرس -->
            <div class="sm:col-span-2">
              <label class="block text-sm mb-1 text-gray-600">آدرس (اختیاری)</label>

              <input
                v-model="form.address"
                type="text"
                placeholder="آدرس محل سکونت"
                class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>
        </div>

        <!-- مدارک -->
        <div class="border border-gray-200 rounded-lg p-4">
          <h2 class="text-sm font-bold text-gray-700 mb-1">مدارک *</h2>

          <p class="text-xs text-gray-400 mb-4">
            تصویر واضح از کارت ملی و گواهینامه (حداکثر ۵ مگابایت برای هر تصویر)
          </p>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <!-- تصویر کارت ملی -->
            <div>
              <label
                class="flex flex-col items-center justify-center gap-2 border-2 border-dashed rounded-lg h-32 cursor-pointer hover:border-primary-500 transition overflow-hidden"
                :class="showFieldError('nationalIdImage') ? 'border-red-400' : 'border-gray-300'"
              >
                <img
                  v-if="nationalIdImagePreview"
                  :src="nationalIdImagePreview"
                  class="w-full h-full object-cover"
                />

                <template v-else>
                  <CreditCard :size="26" class="text-gray-400" />

                  <span class="text-xs text-gray-500 text-center px-2"> تصویر کارت ملی </span>
                </template>

                <input
                  type="file"
                  accept="image/*"
                  class="hidden"
                  @change="onNationalIdImageChange"
                />
              </label>

              <p v-if="showFieldError('nationalIdImage')" class="text-xs text-red-500 mt-1">
                آپلود این تصویر الزامی است.
              </p>

              <div
                v-if="existingImagesByType('NATIONAL_ID_CARD').length"
                class="flex flex-wrap gap-2 mt-2"
              >
                <div
                  v-for="img in existingImagesByType('NATIONAL_ID_CARD')"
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

            <!-- تصویر گواهینامه -->
            <div>
              <label
                class="flex flex-col items-center justify-center gap-2 border-2 border-dashed rounded-lg h-32 cursor-pointer hover:border-primary-500 transition overflow-hidden"
                :class="showFieldError('licenseImage') ? 'border-red-400' : 'border-gray-300'"
              >
                <img
                  v-if="licenseImagePreview"
                  :src="licenseImagePreview"
                  class="w-full h-full object-cover"
                />

                <template v-else>
                  <FileText :size="26" class="text-gray-400" />

                  <span class="text-xs text-gray-500 text-center px-2"> تصویر گواهینامه </span>
                </template>

                <input type="file" accept="image/*" class="hidden" @change="onLicenseImageChange" />
              </label>

              <p v-if="showFieldError('licenseImage')" class="text-xs text-red-500 mt-1">
                آپلود این تصویر الزامی است.
              </p>

              <div v-if="existingImagesByType('LICENSE').length" class="flex flex-wrap gap-2 mt-2">
                <div
                  v-for="img in existingImagesByType('LICENSE')"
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
            @click="router.push('/friends')"
            class="px-5 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 transition"
          >
            انصراف
          </button>
        </div>
      </form>
    </div>
  </ApplicantLayout>
</template>
