import { prisma } from '../../config/prisma';
import { NotificationType } from '@prisma/client';

interface CreateNotificationInput {
  userId: string;
  title: string;
  message: string;
  type?: NotificationType;
  relatedApplicationId?: string;
}

export async function createNotification(input: CreateNotificationInput) {
  return prisma.notification.create({
    data: {
      userId: input.userId,
      title: input.title,
      message: input.message,
      type: input.type ?? 'APPLICATION_STATUS_CHANGED',
      relatedApplicationId: input.relatedApplicationId,
    },
  });
}

// Helper مخصوص تغییر وضعیت درخواست: خودش userId مربوطه را از روی applicationId پیدا می‌کند
// تا سرویس‌های dispatch/applications مجبور نباشند userId را جداگانه پاس بدهند.
export async function notifyApplicationStatusChange(
  applicationId: string,
  title: string,
  message: string,
) {
  const application = await prisma.licenseApplication.findUnique({
    where: { id: applicationId },
    select: { userId: true },
  });

  if (!application) return;

  await createNotification({
    userId: application.userId,
    title,
    message,
    relatedApplicationId: applicationId,
  });
}

// Phase 1 (company-panel) — اعلان به تمام کاربر(های) یک شرکت (فعلاً هر شرکت یک کاربر دارد،
// اما این تابع برای پشتیبانی از چند کاربر در آینده هم به‌صورت عمومی نوشته شده است).
export async function notifyCompanyUsers(
  companyId: string,
  title: string,
  message: string,
  relatedApplicationId?: string,
) {
  const companyUsers = await prisma.user.findMany({
    where: { companyId, isActive: true },
    select: { id: true },
  });

  if (companyUsers.length === 0) return;

  await prisma.notification.createMany({
    data: companyUsers.map((u) => ({
      userId: u.id,
      title,
      message,
      type: 'APPLICATION_STATUS_CHANGED' as const,
      relatedApplicationId,
    })),
  });
}

export async function listMyNotifications(userId: string, limit = 20) {
  return prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
}

export async function getUnreadCount(userId: string) {
  return prisma.notification.count({ where: { userId, isRead: false } });
}

export async function markAsRead(userId: string, id: string) {
  await prisma.notification.updateMany({
    where: { id, userId },
    data: { isRead: true },
  });
}

export async function markAllAsRead(userId: string) {
  await prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true },
  });
}
