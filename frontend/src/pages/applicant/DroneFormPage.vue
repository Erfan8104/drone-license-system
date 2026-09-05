<script setup lang="ts">
import ApplicantLayout from '@/layouts/ApplicantLayout.vue';
import * as dronesService from '@/services/drones.service';
import { useDronesStore } from '@/stores/drones.store';
import { onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();
const dronesStore = useDronesStore();

const droneId = route.params.id as string | undefined;
const isEdit = !!droneId;

const form = reactive({
  model: '',
  serialNumber: '',
  manufacturer: '',
  weightKg: 0,
  maxAltitudeM: 0,
});

const submitting = ref(false);
const loading = ref(isEdit);
const errorMessage = ref('');

onMounted(async () => {
  if (isEdit && droneId) {
    try {
      const drone = await dronesService.getDrone(droneId);
      form.model = drone.model;
      form.serialNumber = drone.serialNumber;
      form.manufacturer = drone.manufacturer;
      form.weightKg = drone.weightKg;
      form.maxAltitudeM = drone.maxAltitudeM;
    } catch {
      errorMessage.value = 'دریافت اطلاعات پهپاد با خطا مواجه شد.';
    } finally {
      loading.value = false;
    }
  }
});

async function handleSubmit() {
  errorMessage.value = '';
  submitting.value = true;
  try {
    if (isEdit && droneId) {
      await dronesStore.editDrone(droneId, { ...form });
    } else {
      await dronesStore.addDrone({ ...form });
    }
    router.push('/drones');
  } catch (err: any) {
    const details = err?.response?.data?.error?.details;
    errorMessage.value = Array.isArray(details) && details.length
      ? details.map((d: any) => d.message).join(' | ')
      : (err?.response?.data?.error?.message ?? 'ذخیره پهپاد با خطا مواجه شد.');
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <ApplicantLayout>
    <div class="max-w-lg mx-auto bg-white rounded-xl shadow p-6">
      <h1 class="text-lg font-bold text-gray-800 mb-5">
        {{ isEdit ? 'ویرایش پهپاد' : 'ثبت پهپاد جدید' }}
      </h1>

      <div v-if="loading" class="text-center text-gray-400 py-8">در حال بارگذاری...</div>

      <form v-else @submit.prevent="handleSubmit" class="space-y-4">
        <div>
          <label class="block text-sm mb-1 text-gray-600">مدل پهپاد</label>
          <input
            v-model="form.model"
            type="text"
            required
            class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div>
          <label class="block text-sm mb-1 text-gray-600">سازنده</label>
          <input
            v-model="form.manufacturer"
            type="text"
            required
            class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div>
          <label class="block text-sm mb-1 text-gray-600">شماره سریال</label>
          <input
            v-model="form.serialNumber"
            type="text"
            required
            class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm mb-1 text-gray-600">وزن (کیلوگرم)</label>
            <input
              v-model.number="form.weightKg"
              type="number"
              step="0.1"
              min="0.1"
              required
              class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label class="block text-sm mb-1 text-gray-600">حداکثر ارتفاع (متر)</label>
            <input
              v-model.number="form.maxAltitudeM"
              type="number"
              min="1"
              required
              class="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        <p v-if="errorMessage" class="text-sm text-red-600">{{ errorMessage }}</p>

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
