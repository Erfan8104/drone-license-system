import { Router } from 'express';
import { authMiddleware, roleMiddleware } from '../../middlewares/auth.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import { droneImageUpload } from '../../config/upload';
import * as dronesController from './drones.controller';

const router = Router();

// Phase 3: هر متقاضی فقط پهپادهای خودش را می‌بیند و مدیریت می‌کند.
router.use(authMiddleware, roleMiddleware(['APPLICANT']));

const imageFields = droneImageUpload.fields([
  { name: 'serialImage', maxCount: 1 },
  { name: 'propellerImages', maxCount: 4 },
  { name: 'overallImage', maxCount: 1 },
]);

router.get('/', asyncHandler(dronesController.listDrones));
router.post('/', imageFields, asyncHandler(dronesController.createDrone));
router.get('/:id', asyncHandler(dronesController.getDrone));
router.patch('/:id', imageFields, asyncHandler(dronesController.updateDrone));
router.delete('/:id/images/:imageId', asyncHandler(dronesController.deleteDroneImage));
router.delete('/:id', asyncHandler(dronesController.deleteDrone));

export default router;
