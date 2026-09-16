<script setup lang="ts">
import { computed, ref } from 'vue';
import { IRAN_LOCATIONS, IRAN_PROVINCES } from '@/data/iranLocations';

const props = withDefaults(
  defineProps<{
    province?: string;
    city?: string;
    disabled?: boolean;
  }>(),
  {
    province: '',
    city: '',
    disabled: false,
  },
);

const emit = defineEmits<{
  (e: 'update:province', value: string): void;
  (e: 'update:city', value: string): void;
}>();

const manualCityMode = ref(false);
const cities = computed(() => IRAN_LOCATIONS[props.province] ?? []);
const isManualCity = computed(
  () => manualCityMode.value || (!!props.city && !cities.value.includes(props.city)),
);

function handleProvinceChange(event: Event) {
  const province = (event.target as HTMLSelectElement).value;
  manualCityMode.value = false;
  emit('update:province', province);
  emit('update:city', '');
}

function handleCityChange(event: Event) {
  const city = (event.target as HTMLSelectElement).value;
  manualCityMode.value = city === '__manual__';
  emit('update:city', manualCityMode.value ? '' : city);
}

function handleManualCityInput(event: Event) {
  emit('update:city', (event.target as HTMLInputElement).value);
}
</script>

<template>
  <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
    <div>
      <label for="flight-province" class="mb-1.5 block text-sm font-medium text-gray-700">
        استان
      </label>
      <select
        id="flight-province"
        :value="province"
        :disabled="disabled"
        autocomplete="address-level1"
        class="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100 disabled:cursor-not-allowed disabled:bg-gray-50"
        @change="handleProvinceChange"
      >
        <option value="" disabled>استان را انتخاب کنید</option>
        <option v-for="item in IRAN_PROVINCES" :key="item.value" :value="item.value">
          {{ item.label }}
        </option>
      </select>
    </div>

    <div>
      <label for="flight-city" class="mb-1.5 block text-sm font-medium text-gray-700"> شهر </label>
      <select
        id="flight-city"
        :value="isManualCity ? '__manual__' : city"
        :disabled="disabled || !province"
        autocomplete="address-level2"
        class="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100 disabled:cursor-not-allowed disabled:bg-gray-50"
        @change="handleCityChange"
      >
        <option value="" disabled>
          {{ province ? 'شهر را انتخاب کنید' : 'ابتدا استان را انتخاب کنید' }}
        </option>
        <option v-for="item in cities" :key="item" :value="item">{{ item }}</option>
        <option value="__manual__">شهر در فهرست نیست؛ ورود دستی</option>
      </select>

      <input
        v-if="isManualCity"
        id="flight-city-manual"
        type="text"
        :value="city"
        :disabled="disabled || !province"
        autocomplete="address-level2"
        placeholder="نام شهر را وارد کنید"
        class="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 disabled:cursor-not-allowed disabled:bg-gray-50"
        @input="handleManualCityInput"
      />
    </div>
  </div>
</template>
