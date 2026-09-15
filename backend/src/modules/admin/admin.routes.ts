import { Router } from 'express';
import { authMiddleware, roleMiddleware } from '../../middlewares/auth.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import * as adminController from './admin.controller';

const router = Router();

router.use(authMiddleware, roleMiddleware(['ADMIN']));

router.get('/dashboard', asyncHandler(adminController.getDashboard));

router.get('/companies', asyncHandler(adminController.listCompanies));
router.get('/companies/:id', asyncHandler(adminController.getCompany));
router.patch('/companies/:id/status', asyncHandler(adminController.updateCompanyStatus));

router.get('/companies/:id/service-areas', asyncHandler(adminController.listServiceAreas));
router.post('/companies/:id/service-areas', asyncHandler(adminController.createServiceArea));
router.patch(
  '/companies/:id/service-areas/:areaId',
  asyncHandler(adminController.updateServiceArea),
);
router.patch(
  '/companies/:id/service-areas/:areaId/status',
  asyncHandler(adminController.updateServiceAreaStatus),
);
router.delete(
  '/companies/:id/service-areas/:areaId',
  asyncHandler(adminController.deleteServiceArea),
);

router.get('/applications', asyncHandler(adminController.listApplications));

router.get('/users', asyncHandler(adminController.listUsers));
router.get('/users/:id', asyncHandler(adminController.getUser));
router.patch('/users/:id/status', asyncHandler(adminController.updateUserStatus));

router.get('/audit-log', asyncHandler(adminController.listAuditLog));

router.get('/drones', asyncHandler(adminController.listDrones));
router.get('/drones/:id', asyncHandler(adminController.getDrone));
router.patch('/drones/:id/verification', asyncHandler(adminController.updateDroneVerification));

export default router;
