import { Request, Response } from 'express';
import * as notificationsService from './notifications.service';

export async function list(req: Request, res: Response) {
  const userId = req.user!.userId;
  const limit = req.query.limit ? Number(req.query.limit) : 20;

  const notifications = await notificationsService.listMyNotifications(userId, limit);

  res.status(200).json({
    success: true,
    data: { notifications },
    message: 'اعلان‌ها دریافت شد.',
  });
}

export async function unreadCount(req: Request, res: Response) {
  const userId = req.user!.userId;
  const count = await notificationsService.getUnreadCount(userId);

  res.status(200).json({
    success: true,
    data: { count },
    message: 'تعداد اعلان‌های نخوانده دریافت شد.',
  });
}

export async function markRead(req: Request, res: Response) {
  const userId = req.user!.userId;
  await notificationsService.markAsRead(userId, req.params.id);

  res.status(200).json({
    success: true,
    data: null,
    message: 'اعلان خوانده شد.',
  });
}

export async function markAllRead(req: Request, res: Response) {
  const userId = req.user!.userId;
  await notificationsService.markAllAsRead(userId);

  res.status(200).json({
    success: true,
    data: null,
    message: 'همه اعلان‌ها خوانده شد.',
  });
}
