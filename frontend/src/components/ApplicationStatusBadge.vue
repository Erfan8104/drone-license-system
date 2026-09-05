<script setup lang="ts">
import { APPLICATION_STATUS_LABELS, type ApplicationStatus } from '@/types/application';

defineProps<{ status: ApplicationStatus }>();

const classMap: Record<ApplicationStatus, string> = {
  DRAFT: 'bg-gray-100 text-gray-600',
  SUBMITTED: 'bg-blue-100 text-blue-700',
  UNDER_REVIEW: 'bg-yellow-100 text-yellow-700',
  DISPATCHED: 'bg-sky-100 text-sky-700',
  NO_COMPANY_FOUND: 'bg-rose-100 text-rose-700',
  APPROVED: 'bg-green-100 text-green-700',
  REJECTED: 'bg-red-100 text-red-700',
  NEEDS_CORRECTION: 'bg-orange-100 text-orange-700',
};
</script>

<template>
  <span class="px-2.5 py-1 rounded-full text-xs font-medium" :class="classMap[status]">
    {{ APPLICATION_STATUS_LABELS[status] }}
  </span>
</template>
