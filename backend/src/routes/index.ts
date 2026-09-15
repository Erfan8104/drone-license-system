import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes';
import dronesRoutes from '../modules/drones/drones.routes';
import friendsRoutes from '../modules/friends/friends.routes';
import usersRoutes from '../modules/users/users.routes';
import applicationsRoutes from '../modules/applications/applications.routes';
import companyRoutes from '../modules/company/company.routes';
import adminRoutes from '../modules/admin/admin.routes';
import notificationsRoutes from '../modules/notifications/notifications.routes';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    data: {
      status: 'ok',
      service: 'drone-license-backend',
      timestamp: new Date().toISOString(),
    },
    message: 'سرویس فعال است',
  });
});

router.use('/auth', authRoutes);
// Phase 3: ماژول‌های users (پروفایل متقاضی) و drones (مدیریت پهپاد)
router.use('/users', usersRoutes);
router.use('/drones', dronesRoutes);
// دوستان (هم‌تیمی‌های قابل انتخاب در درخواست مجوز)
router.use('/friends', friendsRoutes);
// Phase 4: ماژول applications (ثبت درخواست مجوز)
router.use('/applications', applicationsRoutes);
// Phase 5.5: پنل شرکت (پروفایل، محدوده فعالیت، بررسی درخواست‌های Dispatch‌شده)
router.use('/company', companyRoutes);
// Phase 6: پنل مدیریت (Admin) — مدیریت شرکت‌ها و نظارت بر درخواست‌ها
router.use('/admin', adminRoutes);
// ...
router.use('/notifications', notificationsRoutes);

export default router;
