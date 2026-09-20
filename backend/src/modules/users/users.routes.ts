import { Router } from 'express';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import * as usersController from './users.controller';

const router = Router();

router.get('/me/profile', authMiddleware, asyncHandler(usersController.getProfile));
router.patch('/me/profile', authMiddleware, asyncHandler(usersController.updateProfile));
router.patch('/me/password', authMiddleware, asyncHandler(usersController.changePassword));

export default router;
