import { Router } from 'express';
import {
  authMiddleware,
  requireCompanyContext,
  roleMiddleware,
} from '../../middlewares/auth.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import * as companyController from './company.controller';

const router = Router();

// Phase 5.5: تمام مسیرهای این ماژول فقط برای کاربران با نقش COMPANY و متصل به یک Company است.
router.use(authMiddleware, roleMiddleware(['COMPANY']), requireCompanyContext);

router.get('/profile', asyncHandler(companyController.getProfile));
router.patch('/profile', asyncHandler(companyController.updateProfile));

router.get('/service-areas', asyncHandler(companyController.listServiceAreas));
router.post('/service-areas', asyncHandler(companyController.createServiceArea));
router.get('/service-areas/:id', asyncHandler(companyController.getServiceArea));
router.patch('/service-areas/:id', asyncHandler(companyController.updateServiceArea));
router.patch('/service-areas/:id/status', asyncHandler(companyController.updateServiceAreaStatus));
router.delete('/service-areas/:id', asyncHandler(companyController.deleteServiceArea));

router.get('/applications', asyncHandler(companyController.listApplications));
router.get('/applications/:id', asyncHandler(companyController.getApplication));
router.post('/applications/:id/view', asyncHandler(companyController.viewApplication));
router.post('/applications/:id/approve', asyncHandler(companyController.approveApplication));
router.post('/applications/:id/reject', asyncHandler(companyController.rejectApplication));

export default router;
