import { Router } from 'express';
import { authMiddleware, roleMiddleware } from '../../middlewares/auth.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import * as applicationsController from './applications.controller';
import flightAreaRoutes from '../flight-areas/flight-areas.routes';
import { applicationDocumentFields } from '../../config/upload';

const router = Router();

// Phase 4: فقط متقاضی می‌تواند درخواست بسازد و مدیریت کند.
router.use(authMiddleware, roleMiddleware(['APPLICANT']));

router.get('/', asyncHandler(applicationsController.listApplications));
router.post('/', applicationDocumentFields, asyncHandler(applicationsController.createApplication));
router.get('/:id', asyncHandler(applicationsController.getApplication));
router.patch(
  '/:id',
  applicationDocumentFields,
  asyncHandler(applicationsController.updateApplication),
);
router.delete('/:id', asyncHandler(applicationsController.deleteApplication));
router.post('/:id/submit', asyncHandler(applicationsController.submitApplication));

// Phase 5: محدوده پرواز درخواست (nested route)
router.use('/:id/flight-area', flightAreaRoutes);

export default router;
