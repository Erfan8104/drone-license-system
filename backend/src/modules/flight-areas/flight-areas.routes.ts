import { Router } from 'express';
import { authMiddleware, roleMiddleware } from '../../middlewares/auth.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import * as flightAreasController from './flight-areas.controller';

// mergeParams: true تا req.params.id (از مسیر والد /applications/:id) در دسترس باشد
const router = Router({ mergeParams: true });

router.use(authMiddleware, roleMiddleware(['APPLICANT']));

router.get('/', asyncHandler(flightAreasController.getFlightArea));
router.post('/', asyncHandler(flightAreasController.upsertFlightArea));
router.patch('/', asyncHandler(flightAreasController.upsertFlightArea));
router.delete('/', asyncHandler(flightAreasController.deleteFlightArea));

export default router;
