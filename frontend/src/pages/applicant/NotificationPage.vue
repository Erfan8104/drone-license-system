<script setup lang="ts">
import ApplicantLayout from '@/layouts/ApplicantLayout.vue';
import { useNotificationsStore } from '@/stores/notification.store';
import { Bell, CheckCheck } from 'lucide-vue-next';
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';

const store = useNotificationsStore();
const router = useRouter();

onMounted(() => {
  store.fetchList();
});

function formatDate(value: string) {
  return new Date(value).toLocaleString('fa-IR');
}

async function handleClick(id: string, relatedApplicationId: string | null) {
  await store.markRead(id);
  if (relatedApplicationId) {
    router.push({ name: 'application-edit', params: { id: relatedApplicationId } });
  }
}
</script>

<template>
  <ApplicantLayout>
    <div class="mx-auto max-w-2xl">
      <div class="mb-4 flex items-center justify-between">
        <h1 class="text-lg font-bold text-gray-800">اعلان‌ها</h1>

        <button
          v-if="store.items.length"
          type="button"
          class="flex items-center gap-1.5 text-xs font-medium text-primary-600 hover:text-primary-700"
          @click="store.markAllRead"
        >
          <CheckCheck :size="16" />
          علامت‌گذاری همه به‌عنوان خوانده‌شده
        </button>
      </div>

      <div v-if="store.loading" class="rounded-xl bg-white p-8 text-center text-gray-400 shadow">
        در حال بارگذاری...
      </div>

      <div
        v-else-if="!store.items.length"
        class="rounded-xl bg-white p-10 text-center text-gray-400 shadow"
      >
        <Bell class="mx-auto mb-3" :size="28" />
        هنوز اعلانی برای شما ثبت نشده است.
      </div>

      <div v-else class="space-y-2">
        <button
          v-for="item in store.items"
          :key="item.id"
          type="button"
          class="flex w-full items-start gap-3 rounded-xl border p-4 text-right shadow-sm transition"
          :class="item.isRead ? 'border-gray-100 bg-white' : 'border-cyan-200 bg-cyan-50/60'"
          @click="handleClick(item.id, item.relatedApplicationId)"
        >
          <span
            class="mt-1 h-2 w-2 shrink-0 rounded-full"
            :class="item.isRead ? 'bg-gray-300' : 'bg-cyan-500'"
          />

          <div class="min-w-0 flex-1">
            <p class="text-sm font-bold text-gray-800">{{ item.title }}</p>
            <p class="mt-1 text-sm text-gray-600">{{ item.message }}</p>
            <p class="mt-2 text-xs text-gray-400">{{ formatDate(item.createdAt) }}</p>
          </div>
        </button>
      </div>
    </div>
  </ApplicantLayout>
</template>
