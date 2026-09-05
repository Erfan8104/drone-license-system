import { Router } from 'express';
import { authMiddleware, roleMiddleware } from '../../middlewares/auth.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import * as dronesController from './drones.controller';

const router = Router();

// Phase 3: هر متقاضی فقط پهپادهای خودش را می‌بیند و مدیریت می‌کند.
router.use(authMiddleware, roleMiddleware(['APPLICANT']));

router.get('/', asyncHandler(dronesController.listDrones));
router.post('/', asyncHandler(dronesController.createDrone));
router.get('/:id', asyncHandler(dronesController.getDrone));
router.patch('/:id', asyncHandler(dronesController.updateDrone));
router.delete('/:id', asyncHandler(dronesController.deleteDrone));

export default router;
