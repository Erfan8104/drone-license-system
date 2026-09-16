<script setup lang="ts">
import ApplicantLayout from '@/layouts/ApplicantLayout.vue';
import { useFriendsStore } from '@/stores/friends.store';
import { Pencil, Plus, Trash2, Users } from 'lucide-vue-next';
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';

const friendsStore = useFriendsStore();
const router = useRouter();
const deletingId = ref<string | null>(null);

onMounted(() => {
  friendsStore.fetchFriends();
});

function formatBirthDate(value: string) {
  return new Date(value).toLocaleDateString('fa-IR');
}

async function handleDelete(id: string) {
  if (!confirm('آیا از حذف این دوست مطمئن هستید؟')) return;
  deletingId.value = id;
  try {
    await friendsStore.removeFriend(id);
  } catch (err: any) {
    alert(err?.response?.data?.error?.message ?? 'خطا در حذف دوست');
  } finally {
    deletingId.value = null;
  }
}
</script>

<template>
  <ApplicantLayout>
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-xl font-bold text-gray-800">دوستان من</h1>
        <p class="text-sm text-gray-500 mt-1">
          مدیریت هم‌تیمی‌هایی که می‌توانید در درخواست‌های مجوز انتخاب کنید
        </p>
      </div>
      <button
        @click="router.push('/friends/new')"
        class="flex items-center gap-1.5 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
      >
        <Plus :size="18" />
        افزودن هم تیمی جدید
      </button>
    </div>

    <div v-if="friendsStore.loading" class="text-center text-gray-400 py-12">
      در حال بارگذاری...
    </div>

    <div
      v-else-if="friendsStore.friends.length === 0"
      class="bg-white rounded-xl shadow p-10 text-center"
    >
      <Users :size="40" class="mx-auto text-gray-300 mb-3" />
      <p class="text-gray-500">هنوز دوستی ثبت نکرده‌اید.</p>
    </div>

    <div v-else class="grid gap-4 sm:grid-cols-2">
      <div
        v-for="friend in friendsStore.friends"
        :key="friend.id"
        class="bg-white rounded-xl shadow p-5"
      >
        <div class="flex items-start justify-between">
          <div>
            <h3 class="font-bold text-gray-800">{{ friend.firstName }} {{ friend.lastName }}</h3>
            <p class="text-sm text-gray-500" dir="ltr">{{ friend.phone }}</p>
          </div>
        </div>

        <div class="mt-4 grid grid-cols-2 gap-2 text-sm text-gray-600">
          <p>
            <span class="text-gray-400">کد ملی:</span>
            <span dir="ltr">{{ friend.nationalId }}</span>
          </p>
          <p>
            <span class="text-gray-400">تاریخ تولد:</span> {{ formatBirthDate(friend.birthDate) }}
          </p>
          <p v-if="friend.address" class="col-span-2">
            <span class="text-gray-400">آدرس:</span> {{ friend.address }}
          </p>
        </div>

        <div class="flex items-center gap-3 mt-4 pt-4 border-t border-gray-100">
          <button
            @click="router.push(`/friends/${friend.id}/edit`)"
            class="flex items-center gap-1 text-sm text-primary-600 hover:text-primary-800"
          >
            <Pencil :size="15" /> ویرایش
          </button>
          <button
            @click="handleDelete(friend.id)"
            :disabled="deletingId === friend.id"
            class="flex items-center gap-1 text-sm text-red-500 hover:text-red-700 disabled:opacity-50"
          >
            <Trash2 :size="15" /> حذف
          </button>
        </div>
      </div>
    </div>
  </ApplicantLayout>
</template>
