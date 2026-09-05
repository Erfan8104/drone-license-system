<script setup lang="ts">
import ApplicantLayout from '@/layouts/ApplicantLayout.vue';
import DroneStatusBadge from '@/components/DroneStatusBadge.vue';
import { useDronesStore } from '@/stores/drones.store';
import { Pencil, Plane, Plus, Trash2 } from 'lucide-vue-next';
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';

const dronesStore = useDronesStore();
const router = useRouter();
const deletingId = ref<string | null>(null);

onMounted(() => {
  dronesStore.fetchDrones();
});

async function handleDelete(id: string) {
  if (!confirm('آیا از حذف این پهپاد مطمئن هستید؟')) return;
  deletingId.value = id;
  try {
    await dronesStore.removeDrone(id);
  } catch (err: any) {
    alert(err?.response?.data?.error?.message ?? 'خطا در حذف پهپاد');
  } finally {
    deletingId.value = null;
  }
}
</script>

<template>
  <ApplicantLayout>
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-xl font-bold text-gray-800">پهپادهای من</h1>
        <p class="text-sm text-gray-500 mt-1">مدیریت پهپادهای ثبت‌شده شما</p>
      </div>
      <button
        @click="router.push('/drones/new')"
        class="flex items-center gap-1.5 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
      >
        <Plus :size="18" />
        ثبت پهپاد جدید
      </button>
    </div>

    <div v-if="dronesStore.loading" class="text-center text-gray-400 py-12">در حال بارگذاری...</div>

    <div v-else-if="dronesStore.drones.length === 0" class="bg-white rounded-xl shadow p-10 text-center">
      <Plane :size="40" class="mx-auto text-gray-300 mb-3" />
      <p class="text-gray-500">هنوز پهپادی ثبت نکرده‌اید.</p>
    </div>

    <div v-else class="grid gap-4 sm:grid-cols-2">
      <div
        v-for="drone in dronesStore.drones"
        :key="drone.id"
        class="bg-white rounded-xl shadow p-5"
      >
        <div class="flex items-start justify-between">
          <div>
            <h3 class="font-bold text-gray-800">{{ drone.model }}</h3>
            <p class="text-sm text-gray-500">{{ drone.manufacturer }}</p>
          </div>
          <DroneStatusBadge :status="drone.verificationStatus" />
        </div>

        <div class="mt-4 grid grid-cols-2 gap-2 text-sm text-gray-600">
          <p><span class="text-gray-400">سریال:</span> {{ drone.serialNumber }}</p>
          <p><span class="text-gray-400">وزن:</span> {{ drone.weightKg }} کیلوگرم</p>
          <p class="col-span-2"><span class="text-gray-400">حداکثر ارتفاع:</span> {{ drone.maxAltitudeM }} متر</p>
        </div>

        <div class="flex items-center gap-3 mt-4 pt-4 border-t border-gray-100">
          <button
            @click="router.push(`/drones/${drone.id}/edit`)"
            class="flex items-center gap-1 text-sm text-primary-600 hover:text-primary-800"
          >
            <Pencil :size="15" /> ویرایش
          </button>
          <button
            @click="handleDelete(drone.id)"
            :disabled="deletingId === drone.id"
            class="flex items-center gap-1 text-sm text-red-500 hover:text-red-700 disabled:opacity-50"
          >
            <Trash2 :size="15" /> حذف
          </button>
        </div>
      </div>
    </div>
  </ApplicantLayout>
</template>
