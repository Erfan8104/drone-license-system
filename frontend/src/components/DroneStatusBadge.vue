<script setup lang="ts">
import type { DroneVerificationStatus } from '@/types/drone';

defineProps<{ status: DroneVerificationStatus }>();

const labelMap: Record<DroneVerificationStatus, string> = {
  PENDING: 'در انتظار بررسی',
  VERIFIED: 'تأیید شده',
  REJECTED: 'رد شده',
};

const classMap: Record<DroneVerificationStatus, string> = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  VERIFIED: 'bg-green-100 text-green-700',
  REJECTED: 'bg-red-100 text-red-700',
};
</script>

<template>
  <span class="px-2.5 py-1 rounded-full text-xs font-medium" :class="classMap[status]">
    {{ labelMap[status] }}
  </span>
</template>
