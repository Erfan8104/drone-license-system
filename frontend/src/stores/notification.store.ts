import { defineStore } from 'pinia';
import { ref } from 'vue';
import * as notificationsService from '@/services/notification.service';
import type { Notification } from '@/types/notification';

export const useNotificationsStore = defineStore('notifications', () => {
  const items = ref<Notification[]>([]);
  const unreadCount = ref(0);
  const loading = ref(false);

  async function fetchUnreadCount() {
    unreadCount.value = await notificationsService.fetchUnreadCount();
  }

  async function fetchList() {
    loading.value = true;
    try {
      items.value = await notificationsService.fetchNotifications();
    } finally {
      loading.value = false;
    }
  }

  async function markRead(id: string) {
    const target = items.value.find((n) => n.id === id);
    if (target?.isRead) return;

    await notificationsService.markNotificationRead(id);
    if (target) target.isRead = true;
    unreadCount.value = Math.max(0, unreadCount.value - 1);
  }

  async function markAllRead() {
    await notificationsService.markAllNotificationsRead();
    items.value.forEach((n) => (n.isRead = true));
    unreadCount.value = 0;
  }

  return { items, unreadCount, loading, fetchUnreadCount, fetchList, markRead, markAllRead };
});
