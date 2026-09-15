import api from './api';
import type { Notification } from '@/types/notification';

export async function fetchNotifications(limit = 20): Promise<Notification[]> {
  const { data } = await api.get('/notifications', { params: { limit } });
  return data.data.notifications;
}

export async function fetchUnreadCount(): Promise<number> {
  const { data } = await api.get('/notifications/unread-count');
  return data.data.count;
}

export async function markNotificationRead(id: string): Promise<void> {
  await api.patch(`/notifications/${id}/read`);
}

export async function markAllNotificationsRead(): Promise<void> {
  await api.patch('/notifications/read-all');
}
