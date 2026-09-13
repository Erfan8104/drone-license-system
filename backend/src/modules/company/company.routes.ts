import { Router } from 'express';
import {
  authMiddleware,
  requireCompanyContext,
  roleMiddleware,
} from '../../middlewares/auth.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import * as companyController from './company.controller';

const router = Router();

// تمام مسیرهای این ماژول فقط برای کاربران با نقش COMPANY و متصل به یک Company
router.use(authMiddleware, roleMiddleware(['COMPANY']), requireCompanyContext);

// Profile
router.get('/profile', asyncHandler(companyController.getProfile));
router.patch('/profile', asyncHandler(companyController.updateProfile));

// Service Areas
router.get('/service-areas', asyncHandler(companyController.listServiceAreas));
router.post('/service-areas', asyncHandler(companyController.createServiceArea));
router.get('/service-areas/:id', asyncHandler(companyController.getServiceArea));
router.patch('/service-areas/:id', asyncHandler(companyController.updateServiceArea));
router.patch('/service-areas/:id/status', asyncHandler(companyController.updateServiceAreaStatus));
router.delete('/service-areas/:id', asyncHandler(companyController.deleteServiceArea));

// Dashboard
router.get('/dashboard/stats', asyncHandler(companyController.getDashboardStats));

// Applications
router.get('/applications', asyncHandler(companyController.listApplications));
router.get('/applications/:id', asyncHandler(companyController.getApplication));
router.post('/applications/:id/view', asyncHandler(companyController.viewApplication));
router.post('/applications/:id/approve', asyncHandler(companyController.approveApplication));
router.post('/applications/:id/reject', asyncHandler(companyController.rejectApplication));

export default router;
