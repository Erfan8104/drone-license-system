import { Router } from 'express';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import * as notificationsController from './notifications.controller';

const router = Router();

router.get('/', authMiddleware, asyncHandler(notificationsController.list));
router.get('/unread-count', authMiddleware, asyncHandler(notificationsController.unreadCount));
router.patch('/:id/read', authMiddleware, asyncHandler(notificationsController.markRead));
router.patch('/read-all', authMiddleware, asyncHandler(notificationsController.markAllRead));

export default router;
