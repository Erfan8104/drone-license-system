<script setup lang="ts">
import { computed } from 'vue';
import ApplicationStepHeader from '@/components/application/ApplicationStepHeader.vue';
import type { Friend } from '@/types/friend';

const props = withDefaults(
  defineProps<{
    modelValue: string[];
    friends: Friend[];
    readOnly?: boolean;
  }>(),
  {
    readOnly: false,
  },
);

const emit = defineEmits<{
  (e: 'update:modelValue', value: string[]): void;
}>();

const selectedFriends = computed(() =>
  props.friends.filter((friend) => props.modelValue.includes(friend.id)),
);

function isSelected(friendId: string) {
  return props.modelValue.includes(friendId);
}

function toggleFriend(friendId: string) {
  if (props.readOnly) return;

  if (isSelected(friendId)) {
    emit(
      'update:modelValue',
      props.modelValue.filter((id) => id !== friendId),
    );
  } else {
    emit('update:modelValue', [...props.modelValue, friendId]);
  }
}

function formatBirthDate(value: string) {
  return new Date(value).toLocaleDateString('fa-IR');
}
</script>

<template>
  <div dir="rtl">
    <ApplicationStepHeader
      :step="4"
      title="هم‌تیمی‌ها"
      description="در صورت نیاز، هم‌تیمی‌هایی که همراه شما در این پرواز حضور دارند را انتخاب کنید. این مرحله اختیاری است."
    />

    <!-- Empty state -->
    <div
      v-if="!friends.length"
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
          stroke-width="1.7"
          class="h-6 w-6"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M17 20h5v-2a4 4 0 0 0-3-3.87M9 20H4v-2a4 4 0 0 1 3-3.87m5-9.13a4 4 0 1 1 0 8 4 4 0 0 1 0-8Zm6 4a4 4 0 1 1-4-4"
          />
        </svg>
      </div>

      <p class="mt-3 text-sm font-semibold text-gray-700">هنوز دوستی ثبت نکرده‌اید</p>

      <p class="mt-1 text-xs leading-5 text-gray-500">
        این مرحله اختیاری است؛ می‌توانید بدون انتخاب هم‌تیمی ادامه دهید، یا ابتدا از بخش «دوستان من»
        یک دوست اضافه کنید.
      </p>
    </div>

    <!-- Friends list -->
    <div v-else class="space-y-3">
      <div
        v-for="friend in friends"
        :key="friend.id"
        class="cursor-pointer rounded-xl border bg-white p-4 transition-all"
        :class="
          isSelected(friend.id)
            ? 'border-primary-500 bg-primary-50/30 ring-2 ring-primary-100'
            : 'border-gray-200 hover:border-primary-300 hover:bg-gray-50'
        "
        @click="toggleFriend(friend.id)"
      >
        <div class="flex items-start gap-4">
          <!-- Checkbox -->
          <div class="pt-1">
            <input
              type="checkbox"
              :checked="isSelected(friend.id)"
              :disabled="readOnly"
              class="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              @click.stop
              @change="toggleFriend(friend.id)"
            />
          </div>

          <!-- آیکون -->
          <div
            class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
            :class="
              isSelected(friend.id)
                ? 'bg-primary-100 text-primary-700'
                : 'bg-gray-100 text-gray-500'
            "
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.6"
              class="h-6 w-6"
            >
              <circle cx="12" cy="8" r="3.2" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M5.5 20a6.5 6.5 0 0 1 13 0" />
            </svg>
          </div>

          <!-- اطلاعات اصلی -->
          <div class="min-w-0 flex-1">
            <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 class="text-sm font-bold text-gray-800">
                  {{ friend.firstName }} {{ friend.lastName }}
                </h3>

                <p class="mt-1 text-xs text-gray-500" dir="ltr">{{ friend.phone }}</p>
              </div>
            </div>

            <!-- جزئیات -->
            <div class="mt-4 grid grid-cols-2 gap-3 border-t border-gray-100 pt-3 sm:grid-cols-3">
              <div>
                <p class="text-[11px] text-gray-400">کد ملی</p>

                <p class="mt-1 truncate text-xs font-medium text-gray-700" dir="ltr">
                  {{ friend.nationalId }}
                </p>
              </div>

              <div>
                <p class="text-[11px] text-gray-400">تاریخ تولد</p>

                <p class="mt-1 text-xs font-medium text-gray-700">
                  {{ formatBirthDate(friend.birthDate) }}
                </p>
              </div>

              <div v-if="friend.address" class="col-span-2 sm:col-span-1">
                <p class="text-[11px] text-gray-400">آدرس</p>

                <p class="mt-1 truncate text-xs font-medium text-gray-700">
                  {{ friend.address }}
                </p>
              </div>
            </div>
          </div>

          <!-- تیک انتخاب -->
          <div v-if="isSelected(friend.id)" class="shrink-0 text-primary-600">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              class="h-5 w-5"
            >
              <circle cx="12" cy="12" r="9" />
              <path stroke-linecap="round" stroke-linejoin="round" d="m8 12 2.5 2.5L16 9" />
            </svg>
          </div>
        </div>
      </div>
    </div>

    <!-- خلاصه انتخاب‌شده‌ها -->
    <div
      v-if="selectedFriends.length"
      class="mt-5 rounded-xl border border-green-200 bg-green-50 px-4 py-4"
    >
      <div class="flex items-start gap-3">
        <div class="mt-0.5 shrink-0 text-green-600">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            class="h-5 w-5"
          >
            <circle cx="12" cy="12" r="9" />
            <path stroke-linecap="round" stroke-linejoin="round" d="m8 12 2.5 2.5L16 9" />
          </svg>
        </div>

        <div>
          <p class="text-sm font-semibold text-green-800">
            {{ selectedFriends.length }} هم‌تیمی انتخاب شده است
          </p>

          <p class="mt-1 text-xs leading-5 text-green-700">
            {{ selectedFriends.map((f) => `${f.firstName} ${f.lastName}`).join('، ') }}
          </p>
        </div>
      </div>
    </div>

    <!-- Read only -->
    <div v-if="readOnly" class="mt-5 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
      <p class="text-xs leading-5 text-gray-500">انتخاب هم‌تیمی در این درخواست قابل ویرایش نیست.</p>
    </div>
  </div>
</template>
