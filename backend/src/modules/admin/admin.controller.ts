import { Request, Response } from 'express';
import * as adminService from './admin.service';
import {
  parsePagination,
  throwIfInvalid,
  validateCompanyStatusFilter,
  validateCompanyStatusInput,
  validateDroneTypeFilter,
  validateDroneVerificationInput,
  validateDroneVerificationStatusFilter,
  validateServiceAreaInput,
  validateServiceAreaStatusInput,
  validateUserActiveFilter,
  validateUserRoleFilter,
  validateUserStatusInput,
} from './admin.validation';
// ---------- Dashboard ----------

export async function getDashboard(_req: Request, res: Response) {
  const summary = await adminService.getDashboardSummary();
  res.status(200).json({ success: true, data: summary, message: 'خلاصه وضعیت سیستم دریافت شد.' });
}

// ---------- Companies ----------

export async function listCompanies(req: Request, res: Response) {
  const { page, pageSize } = parsePagination(req.query as Record<string, unknown>);
  const status = validateCompanyStatusFilter(req.query.status);
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : undefined;

  const result = await adminService.listCompanies({ page, pageSize, search, status });
  res.status(200).json({ success: true, data: result, message: 'لیست شرکت‌ها دریافت شد.' });
}

export async function getCompany(req: Request, res: Response) {
  const result = await adminService.getCompanyDetail(req.params.id);
  res.status(200).json({ success: true, data: result, message: 'جزئیات شرکت دریافت شد.' });
}

export async function updateCompanyStatus(req: Request, res: Response) {
  const errors = validateCompanyStatusInput(req.body);
  throwIfInvalid(errors);

  const company = await adminService.updateCompanyStatus(
    req.user!.userId,
    req.params.id,
    req.body.status,
    req.body.reason,
  );

  res.status(200).json({ success: true, data: { company }, message: 'وضعیت شرکت به‌روزرسانی شد.' });
}

// ---------- Company Service Areas (Admin oversight) ----------

export async function listServiceAreas(req: Request, res: Response) {
  const items = await adminService.listCompanyServiceAreas(req.params.id);
  res
    .status(200)
    .json({ success: true, data: { items }, message: 'لیست محدوده‌های فعالیت دریافت شد.' });
}

export async function createServiceArea(req: Request, res: Response) {
  const errors = validateServiceAreaInput(req.body);
  throwIfInvalid(errors);

  const { name, geometry, centerLat, centerLng } = req.body;
  const serviceArea = await adminService.createCompanyServiceArea(req.params.id, {
    name,
    geometry,
    centerLat,
    centerLng,
  });

  res
    .status(201)
    .json({ success: true, data: { serviceArea }, message: 'محدوده فعالیت ایجاد شد.' });
}

export async function updateServiceArea(req: Request, res: Response) {
  const errors = validateServiceAreaInput(req.body);
  throwIfInvalid(errors);

  const { name, geometry, centerLat, centerLng } = req.body;
  const serviceArea = await adminService.updateCompanyServiceArea(
    req.params.id,
    req.params.areaId,
    {
      name,
      geometry,
      centerLat,
      centerLng,
    },
  );

  res
    .status(200)
    .json({ success: true, data: { serviceArea }, message: 'محدوده فعالیت به‌روزرسانی شد.' });
}

export async function updateServiceAreaStatus(req: Request, res: Response) {
  const errors = validateServiceAreaStatusInput(req.body);
  throwIfInvalid(errors);

  const serviceArea = await adminService.updateCompanyServiceAreaStatus(
    req.params.id,
    req.params.areaId,
    req.body.status,
    req.user!.userId,
  );

  res
    .status(200)
    .json({ success: true, data: { serviceArea }, message: 'وضعیت محدوده فعالیت به‌روزرسانی شد.' });
}

export async function deleteServiceArea(req: Request, res: Response) {
  await adminService.deleteCompanyServiceArea(req.params.id, req.params.areaId);
  res.status(200).json({ success: true, data: null, message: 'محدوده فعالیت حذف شد.' });
}

// ---------- Applications (read-only monitoring) ----------

export async function listApplications(req: Request, res: Response) {
  const { page, pageSize } = parsePagination(req.query as Record<string, unknown>);
  const query = req.query as Record<string, unknown>;

  const result = await adminService.listApplications({
    page,
    pageSize,
    status: typeof query.status === 'string' ? query.status : undefined,
    dateFrom: typeof query.dateFrom === 'string' ? query.dateFrom : undefined,
    dateTo: typeof query.dateTo === 'string' ? query.dateTo : undefined,
    applicantSearch: typeof query.applicantSearch === 'string' ? query.applicantSearch : undefined,
    approvedCompanyId:
      typeof query.approvedCompanyId === 'string' ? query.approvedCompanyId : undefined,
  });

  res.status(200).json({ success: true, data: result, message: 'لیست درخواست‌ها دریافت شد.' });
}

// ---------- Users (Admin management) ----------

export async function listUsers(req: Request, res: Response) {
  const { page, pageSize } = parsePagination(req.query as Record<string, unknown>);
  const role = validateUserRoleFilter(req.query.role);
  const isActive = validateUserActiveFilter(req.query.isActive);
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : undefined;

  const result = await adminService.listUsers({ page, pageSize, search, role, isActive });
  res.status(200).json({ success: true, data: result, message: 'لیست کاربران دریافت شد.' });
}

export async function getUser(req: Request, res: Response) {
  const result = await adminService.getUserDetail(req.params.id);
  res.status(200).json({ success: true, data: result, message: 'جزئیات کاربر دریافت شد.' });
}

export async function updateUserStatus(req: Request, res: Response) {
  const errors = validateUserStatusInput(req.body);
  throwIfInvalid(errors);

  const user = await adminService.updateUserStatus(
    req.user!.userId,
    req.params.id,
    req.body.isActive,
    req.body.reason,
  );

  res.status(200).json({
    success: true,
    data: { user },
    message: user.isActive ? 'کاربر فعال شد.' : 'کاربر غیرفعال شد.',
  });
}

// ---------- Audit Log ----------

export async function listAuditLog(req: Request, res: Response) {
  const { page, pageSize } = parsePagination(req.query as Record<string, unknown>);
  const query = req.query as Record<string, unknown>;

  const result = await adminService.listAuditLogs({
    page,
    pageSize,
    action: typeof query.action === 'string' ? query.action : undefined,
    entityType: typeof query.entityType === 'string' ? query.entityType : undefined,
    actorUserId: typeof query.actorUserId === 'string' ? query.actorUserId : undefined,
    dateFrom: typeof query.dateFrom === 'string' ? query.dateFrom : undefined,
    dateTo: typeof query.dateTo === 'string' ? query.dateTo : undefined,
  });

  res.status(200).json({ success: true, data: result, message: 'گزارش رویدادها دریافت شد.' });
}

// ---------- Drones (Admin verification) ----------

export async function listDrones(req: Request, res: Response) {
  const { page, pageSize } = parsePagination(req.query as Record<string, unknown>);
  const verificationStatus = validateDroneVerificationStatusFilter(req.query.verificationStatus);
  const droneType = validateDroneTypeFilter(req.query.droneType);
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : undefined;

  const result = await adminService.listDrones({
    page,
    pageSize,
    search,
    verificationStatus,
    droneType,
  });
  res.status(200).json({ success: true, data: result, message: 'لیست پهپادها دریافت شد.' });
}

export async function getDrone(req: Request, res: Response) {
  const drone = await adminService.getDroneDetail(req.params.id);
  res.status(200).json({ success: true, data: { drone }, message: 'جزئیات پهپاد دریافت شد.' });
}

export async function updateDroneVerification(req: Request, res: Response) {
  const errors = validateDroneVerificationInput(req.body);
  throwIfInvalid(errors);

  const drone = await adminService.updateDroneVerification(
    req.user!.userId,
    req.params.id,
    req.body.status,
    req.body.reason,
  );

  const messages: Record<string, string> = {
    VERIFIED: 'پهپاد تأیید شد.',
    REJECTED: 'پهپاد رد شد.',
    PENDING: 'وضعیت پهپاد به «در انتظار بررسی» بازگردانده شد.',
  };

  res.status(200).json({ success: true, data: { drone }, message: messages[req.body.status] });
}
