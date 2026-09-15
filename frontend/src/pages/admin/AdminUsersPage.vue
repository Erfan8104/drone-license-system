<script setup lang="ts">
import AdminLayout from '@/layouts/AdminLayout.vue';
import * as adminService from '@/services/admin.service';
import {
  USER_ROLE_LABELS,
  type AdminUserListItem,
  type Pagination,
  type UserRole,
} from '@/types/admin';
import { Search } from 'lucide-vue-next';
import { onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

const items = ref<AdminUserListItem[]>([]);
const pagination = ref<Pagination | null>(null);
const loading = ref(true);
const errorMessage = ref('');

const search = ref('');
const roleFilter = ref<UserRole | ''>('');
const activeFilter = ref<'' | 'true' | 'false'>('');
const page = ref(1);

const roleOptions: { value: UserRole | ''; label: string }[] = [
  { value: '', label: 'همه نقش‌ها' },
  ...(Object.entries(USER_ROLE_LABELS) as [UserRole, string][]).map(([value, label]) => ({
    value,
    label,
  })),
];

const activeOptions: { value: '' | 'true' | 'false'; label: string }[] = [
  { value: '', label: 'همه وضعیت‌ها' },
  { value: 'true', label: 'فعال' },
  { value: 'false', label: 'غیرفعال' },
];

let searchDebounce: ReturnType<typeof setTimeout> | null = null;

async function load() {
  loading.value = true;
  errorMessage.value = '';
  try {
    const result = await adminService.listUsers({
      page: page.value,
      pageSize: 20,
      search: search.value || undefined,
      role: roleFilter.value || undefined,
      isActive: activeFilter.value === '' ? undefined : activeFilter.value === 'true',
    });
    items.value = result.items;
    pagination.value = result.pagination;
  } catch (err: any) {
    errorMessage.value =
      err?.response?.data?.error?.message ?? 'دریافت لیست کاربران با خطا مواجه شد.';
  } finally {
    loading.value = false;
  }
}

onMounted(load);

watch([roleFilter, activeFilter], () => {
  page.value = 1;
  load();
});

watch(search, () => {
  if (searchDebounce) clearTimeout(searchDebounce);
  searchDebounce = setTimeout(() => {
    page.value = 1;
    load();
  }, 400);
});

function goToPage(p: number) {
  page.value = p;
  load();
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString('fa-IR');
}
</script>

<template>
  <AdminLayout>
    <h1 class="text-xl font-bold text-gray-800 mb-6">مدیریت کاربران</h1>

    <div
      class="bg-white rounded-xl shadow p-4 mb-4 flex flex-col sm:flex-row gap-3 sm:items-center"
    >
      <div class="relative flex-1">
        <Search :size="16" class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          v-model="search"
          type="text"
          placeholder="جستجو بر اساس نام، ایمیل یا تلفن"
          class="w-full rounded-lg border border-gray-300 pr-9 pl-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>
      <select
        v-model="roleFilter"
        class="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
      >
        <option v-for="opt in roleOptions" :key="opt.value" :value="opt.value">
          {{ opt.label }}
        </option>
      </select>
      <select
        v-model="activeFilter"
        class="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
      >
        <option v-for="opt in activeOptions" :key="opt.value" :value="opt.value">
          {{ opt.label }}
        </option>
      </select>
    </div>

    <div v-if="loading" class="text-gray-500 text-sm">در حال بارگذاری...</div>
    <div v-else-if="errorMessage" class="bg-white rounded-xl shadow p-6 text-sm text-red-600">
      {{ errorMessage }}
    </div>
    <div
      v-else-if="items.length === 0"
      class="bg-white rounded-xl shadow p-8 text-center text-gray-400 text-sm"
    >
      کاربری یافت نشد.
    </div>

    <div v-else class="bg-white rounded-xl shadow overflow-x-auto">
      <table class="w-full text-sm text-right">
        <thead class="bg-gray-50 text-gray-500">
          <tr>
            <th class="px-4 py-3 font-medium">نام و ایمیل</th>
            <th class="px-4 py-3 font-medium">تلفن</th>
            <th class="px-4 py-3 font-medium">نقش</th>
            <th class="px-4 py-3 font-medium">شرکت</th>
            <th class="px-4 py-3 font-medium">پهپاد / درخواست</th>
            <th class="px-4 py-3 font-medium">وضعیت</th>
            <th class="px-4 py-3 font-medium">تاریخ ثبت</th>
            <th class="px-4 py-3 font-medium">عملیات</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in items" :key="user.id" class="border-t border-gray-100">
            <td class="px-4 py-3">
              <p class="text-gray-800 font-medium">{{ user.fullName }}</p>
              <p class="text-gray-400 text-xs">{{ user.email }}</p>
            </td>
            <td class="px-4 py-3 text-gray-500">{{ user.phone ?? '—' }}</td>
            <td class="px-4 py-3 text-gray-600">{{ USER_ROLE_LABELS[user.role] }}</td>
            <td class="px-4 py-3 text-gray-600">{{ user.company?.name ?? '—' }}</td>
            <td class="px-4 py-3 text-gray-500">
              {{ user._count.drones }} / {{ user._count.applications }}
            </td>
            <td class="px-4 py-3">
              <span
                class="text-xs px-2 py-1 rounded-full"
                :class="user.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'"
              >
                {{ user.isActive ? 'فعال' : 'غیرفعال' }}
              </span>
            </td>
            <td class="px-4 py-3 text-gray-500">{{ formatDate(user.createdAt) }}</td>
            <td class="px-4 py-3">
              <button
                @click="router.push(`/admin/users/${user.id}`)"
                class="text-primary-600 hover:text-primary-700 text-xs font-medium"
              >
                مشاهده
              </button>
            </td>
          </tr>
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
