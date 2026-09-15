<script setup lang="ts">
import AdminLayout from '@/layouts/AdminLayout.vue';
import * as adminService from '@/services/admin.service';
import {
  AUDIT_ACTION_LABELS,
  ENTITY_TYPE_LABELS,
  type AuditLogEntry,
  type Pagination,
} from '@/types/admin';
import { ChevronDown, ChevronUp } from 'lucide-vue-next';
import { onMounted, ref, watch } from 'vue';

const items = ref<AuditLogEntry[]>([]);
const pagination = ref<Pagination | null>(null);
const loading = ref(true);
const errorMessage = ref('');

const actionFilter = ref('');
const entityTypeFilter = ref('');
const dateFrom = ref('');
const dateTo = ref('');
const page = ref(1);

const expandedRows = ref<Set<string>>(new Set());

const actionOptions: { value: string; label: string }[] = [
  { value: '', label: 'همه رویدادها' },
  ...(Object.entries(AUDIT_ACTION_LABELS) as [string, string][]).map(([value, label]) => ({
    value,
    label,
  })),
];

const entityTypeOptions: { value: string; label: string }[] = [
  { value: '', label: 'همه موجودیت‌ها' },
  ...(Object.entries(ENTITY_TYPE_LABELS) as [string, string][]).map(([value, label]) => ({
    value,
    label,
  })),
];

async function load() {
  loading.value = true;
  errorMessage.value = '';
  try {
    const result = await adminService.listAuditLog({
      page: page.value,
      pageSize: 20,
      action: actionFilter.value || undefined,
      entityType: entityTypeFilter.value || undefined,
      dateFrom: dateFrom.value || undefined,
      dateTo: dateTo.value || undefined,
    });
    items.value = result.items;
    pagination.value = result.pagination;
  } catch (err: any) {
    errorMessage.value =
      err?.response?.data?.error?.message ?? 'دریافت گزارش رویدادها با خطا مواجه شد.';
  } finally {
    loading.value = false;
  }
}

onMounted(load);

watch([actionFilter, entityTypeFilter, dateFrom, dateTo], () => {
  page.value = 1;
  load();
});

function goToPage(p: number) {
  page.value = p;
  load();
}

function toggleExpanded(id: string) {
  if (expandedRows.value.has(id)) {
    expandedRows.value.delete(id);
  } else {
    expandedRows.value.add(id);
  }
  // برای واکنش‌پذیری Vue نسبت به تغییر Set
  expandedRows.value = new Set(expandedRows.value);
}

function formatDateTime(value: string): string {
  return new Date(value).toLocaleString('fa-IR');
}
</script>

<template>
  <AdminLayout>
    <h1 class="text-xl font-bold text-gray-800 mb-6">گزارش رویدادها</h1>

    <div
      class="bg-white rounded-xl shadow p-4 mb-4 flex flex-col sm:flex-row gap-3 sm:items-center flex-wrap"
    >
      <select
        v-model="actionFilter"
        class="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
      >
        <option v-for="opt in actionOptions" :key="opt.value" :value="opt.value">
          {{ opt.label }}
        </option>
      </select>
      <select
        v-model="entityTypeFilter"
        class="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
      >
        <option v-for="opt in entityTypeOptions" :key="opt.value" :value="opt.value">
          {{ opt.label }}
        </option>
      </select>
      <div class="flex items-center gap-2 text-sm text-gray-500">
        <label>از تاریخ</label>
        <input
          v-model="dateFrom"
          type="date"
          class="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>
      <div class="flex items-center gap-2 text-sm text-gray-500">
        <label>تا تاریخ</label>
        <input
          v-model="dateTo"
          type="date"
          class="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>
    </div>

    <div v-if="loading" class="text-gray-500 text-sm">در حال بارگذاری...</div>
    <div v-else-if="errorMessage" class="bg-white rounded-xl shadow p-6 text-sm text-red-600">
      {{ errorMessage }}
    </div>
    <div
      v-else-if="items.length === 0"
      class="bg-white rounded-xl shadow p-8 text-center text-gray-400 text-sm"
    >
      رویدادی یافت نشد.
    </div>

    <div v-else class="bg-white rounded-xl shadow overflow-x-auto">
      <table class="w-full text-sm text-right">
        <thead class="bg-gray-50 text-gray-500">
          <tr>
            <th class="px-4 py-3 font-medium">زمان</th>
            <th class="px-4 py-3 font-medium">رویداد</th>
            <th class="px-4 py-3 font-medium">موجودیت</th>
            <th class="px-4 py-3 font-medium">انجام‌دهنده</th>
            <th class="px-4 py-3 font-medium">جزئیات</th>
          </tr>
        </thead>
        <tbody>
          <template v-for="log in items" :key="log.id">
            <tr class="border-t border-gray-100">
              <td class="px-4 py-3 text-gray-500 whitespace-nowrap">
                {{ formatDateTime(log.createdAt) }}
              </td>
              <td class="px-4 py-3 text-gray-800">
                {{ AUDIT_ACTION_LABELS[log.action] ?? log.action }}
              </td>
              <td class="px-4 py-3 text-gray-600">
                {{ ENTITY_TYPE_LABELS[log.entityType] ?? log.entityType }}
                <span class="text-gray-400 font-mono text-xs">#{{ log.entityId.slice(0, 8) }}</span>
              </td>
              <td class="px-4 py-3">
                <template v-if="log.actor">
                  <p class="text-gray-800">{{ log.actor.fullName }}</p>
                  <p class="text-gray-400 text-xs">{{ log.actor.email }}</p>
                </template>
                <span v-else class="text-gray-400 text-xs">سیستم</span>
              </td>
              <td class="px-4 py-3">
                <button
                  v-if="log.metadata"
                  @click="toggleExpanded(log.id)"
                  class="flex items-center gap-1 text-primary-600 hover:text-primary-700 text-xs font-medium"
                >
                  {{ expandedRows.has(log.id) ? 'بستن' : 'نمایش' }}
                  <component :is="expandedRows.has(log.id) ? ChevronUp : ChevronDown" :size="14" />
                </button>
                <span v-else class="text-gray-300 text-xs">—</span>
              </td>
            </tr>
            <tr
              v-if="expandedRows.has(log.id) && log.metadata"
              class="border-t border-gray-50 bg-gray-50"
            >
              <td colspan="5" class="px-4 py-3">
                <pre class="text-xs text-gray-600 whitespace-pre-wrap font-mono">{{
                  JSON.stringify(log.metadata, null, 2)
                }}</pre>
              </td>
            </tr>
          </template>
        </tbody>
      </table>

      <div
        v-if="pagination && pagination.totalPages > 1"
        class="flex items-center justify-center gap-2 py-4 border-t border-gray-100"
      >
        <button
          v-for="p in pagination.totalPages"
          :key="p"
          @click="goToPage(p)"
          class="w-8 h-8 rounded-lg text-xs transition"
          :class="p === page ? 'bg-primary-600 text-white' : 'text-gray-500 hover:bg-gray-100'"
        >
          {{ p }}
        </button>
      </div>
    </div>
  </AdminLayout>
</template>
