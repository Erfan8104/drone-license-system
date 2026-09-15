import { useAuthStore } from '@/stores/auth.store';
import { createRouter, createWebHistory } from 'vue-router';

// Phase 5.5: مسیرهای پنل شرکت (Company) اضافه شدند + role-guard برای جداسازی
// دسترسی متقاضی (APPLICANT) از شرکت (COMPANY).
const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/pages/HomePage.vue'),
      meta: { requiresAuth: true, roles: ['APPLICANT'] },
    },

    {
      path: '/login',
      name: 'login',
      component: () => import('@/pages/auth/LoginPage.vue'),
      meta: { guestOnly: true },
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('@/pages/auth/RegisterPage.vue'),
      meta: { guestOnly: true },
    },
    {
      // Phase 5.5: ثبت‌نام شرکت
      path: '/register/company',
      name: 'register-company',
      component: () => import('@/pages/auth/RegisterCompanyPage.vue'),
      meta: { guestOnly: true },
    },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('@/pages/applicant/ProfilePage.vue'),
      meta: { requiresAuth: true, roles: ['APPLICANT'] },
    },
    {
      path: '/help',
      name: 'help',
      component: () => import('@/pages/applicant/HelpPage.vue'),
      meta: { requiresAuth: true, roles: ['APPLICANT'] },
    },
    {
      path: '/notifications',
      name: 'notifications',
      component: () => import('@/pages/applicant/NotificationPage.vue'),
      meta: { requiresAuth: true, roles: ['APPLICANT'] },
    },
    {
      path: '/drones',
      name: 'drones',
      component: () => import('@/pages/applicant/DroneListPage.vue'),
      meta: { requiresAuth: true, roles: ['APPLICANT'] },
    },
    {
      path: '/drones/new',
      name: 'drone-new',
      component: () => import('@/pages/applicant/DroneFormPage.vue'),
      meta: { requiresAuth: true, roles: ['APPLICANT'] },
    },
    {
      path: '/drones/:id/edit',
      name: 'drone-edit',
      component: () => import('@/pages/applicant/DroneFormPage.vue'),
      meta: { requiresAuth: true, roles: ['APPLICANT'] },
    },
    {
      path: '/applications',
      name: 'applications',
      component: () => import('@/pages/applicant/ApplicationListPage.vue'),
      meta: { requiresAuth: true, roles: ['APPLICANT'] },
    },
    {
      path: '/applications/new',
      name: 'application-new',
      component: () => import('@/pages/applicant/ApplicationFormPage.vue'),
      meta: { requiresAuth: true, roles: ['APPLICANT'] },
    },
    {
      path: '/applications/:id',
      name: 'application-edit',
      component: () => import('@/pages/applicant/ApplicationFormPage.vue'),
      meta: { requiresAuth: true, roles: ['APPLICANT'] },
    },
    {
      path: '/applications/:id/flight-area',
      name: 'application-flight-area',
      component: () => import('@/pages/applicant/FlightAreaPage.vue'),
      meta: { requiresAuth: true, roles: ['APPLICANT'] },
    },

    // ---------- Phase 5.5: پنل شرکت ----------
    {
      path: '/company/dashboard',
      name: 'company-dashboard',
      component: () => import('@/pages/company/CompanyDashboardPage.vue'),
      meta: { requiresAuth: true, roles: ['COMPANY'] },
    },
    {
      path: '/company/profile',
      name: 'company-profile',
      component: () => import('@/pages/company/CompanyProfilePage.vue'),
      meta: { requiresAuth: true, roles: ['COMPANY'] },
    },
    {
      path: '/company/service-areas',
      name: 'company-service-areas',
      component: () => import('@/pages/company/CompanyServiceAreasPage.vue'),
      meta: { requiresAuth: true, roles: ['COMPANY'] },
    },
    {
      path: '/company/applications',
      name: 'company-applications',
      component: () => import('@/pages/company/CompanyApplicationsListPage.vue'),
      meta: { requiresAuth: true, roles: ['COMPANY'] },
    },
    {
      path: '/company/applications/:id',
      name: 'company-application-detail',
      component: () => import('@/pages/company/CompanyApplicationDetailPage.vue'),
      meta: { requiresAuth: true, roles: ['COMPANY'] },
    },

    // ---------- Phase 6: پنل مدیریت (Admin) ----------
    {
      path: '/admin/dashboard',
      name: 'admin-dashboard',
      component: () => import('@/pages/admin/AdminDashboardPage.vue'),
      meta: { requiresAuth: true, roles: ['ADMIN'] },
    },
    {
      path: '/admin/companies',
      name: 'admin-companies',
      component: () => import('@/pages/admin/AdminCompaniesPage.vue'),
      meta: { requiresAuth: true, roles: ['ADMIN'] },
    },
    {
      path: '/admin/companies/:id',
      name: 'admin-company-detail',
      component: () => import('@/pages/admin/AdminCompanyDetailPage.vue'),
      meta: { requiresAuth: true, roles: ['ADMIN'] },
    },
    {
      path: '/admin/applications',
      name: 'admin-applications',
      component: () => import('@/pages/admin/AdminApplicationsPage.vue'),
      meta: { requiresAuth: true, roles: ['ADMIN'] },
    },

    // ---------- Phase 7: پنل مدیریت — کاربران، پهپادها، گزارش رویدادها ----------
    {
      path: '/admin/users',
      name: 'admin-users',
      component: () => import('@/pages/admin/AdminUsersPage.vue'),
      meta: { requiresAuth: true, roles: ['ADMIN'] },
    },
    {
      path: '/admin/users/:id',
      name: 'admin-user-detail',
      component: () => import('@/pages/admin/AdminUserDetailPage.vue'),
      meta: { requiresAuth: true, roles: ['ADMIN'] },
    },
    {
      path: '/admin/drones',
      name: 'admin-drones',
      component: () => import('@/pages/admin/AdminDronesPage.vue'),
      meta: { requiresAuth: true, roles: ['ADMIN'] },
    },
    {
      path: '/admin/drones/:id',
      name: 'admin-drone-detail',
      component: () => import('@/pages/admin/AdminDroneDetailPage.vue'),
      meta: { requiresAuth: true, roles: ['ADMIN'] },
    },
    {
      path: '/admin/audit-log',
      name: 'admin-audit-log',
      component: () => import('@/pages/admin/AdminAuditLogPage.vue'),
      meta: { requiresAuth: true, roles: ['ADMIN'] },
    },
  ],
});

function homeRouteForRole(role: string | null) {
  if (role === 'COMPANY') return { name: 'company-dashboard' };
  if (role === 'ADMIN') return { name: 'admin-dashboard' };
  return { name: 'home' };
}

router.beforeEach((to) => {
  const authStore = useAuthStore();

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return { name: 'login' };
  }

  if (to.meta.guestOnly && authStore.isAuthenticated) {
    return homeRouteForRole(authStore.role);
  }

  // Phase 5.5: جداسازی دسترسی بر اساس نقش (مثلاً COMPANY نباید به صفحات Applicant برود)
  const allowedRoles = to.meta.roles as string[] | undefined;
  if (allowedRoles && authStore.role && !allowedRoles.includes(authStore.role)) {
    return homeRouteForRole(authStore.role);
  }

  return true;
});

export default router;
