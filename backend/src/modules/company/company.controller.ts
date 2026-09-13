import { Request, Response } from 'express';
import * as companyService from './company.service';
import {
  throwIfInvalid,
  validateProfileInput,
  validateRejectInput,
  validateServiceAreaInput,
  validateServiceAreaStatusInput,
} from './company.validation';

function companyIdOf(req: Request): string {
  // هرگز companyId را از body/params نمی‌گیریم؛ همیشه از توکن احراز هویت (req.user).
  return req.user!.companyId!;
}

// ---------- Profile ----------

export async function getProfile(req: Request, res: Response) {
  const company = await companyService.getMyProfile(companyIdOf(req));
  res.status(200).json({ success: true, data: { company }, message: 'اطلاعات شرکت دریافت شد.' });
}

export async function updateProfile(req: Request, res: Response) {
  const errors = validateProfileInput(req.body);
  throwIfInvalid(errors);

  const { name, phone, email, address, description } = req.body;
  const company = await companyService.updateMyProfile(companyIdOf(req), {
    name,
    phone,
    email,
    address,
    description,
  });

  res.status(200).json({
    success: true,
    data: { company },
    message: 'اطلاعات شرکت با موفقیت به‌روزرسانی شد.',
  });
}

// ---------- Service Areas ----------

export async function listServiceAreas(req: Request, res: Response) {
  const items = await companyService.listServiceAreas(companyIdOf(req));
  res.status(200).json({ success: true, data: { items }, message: 'لیست محدوده‌ها دریافت شد.' });
}

export async function getServiceArea(req: Request, res: Response) {
  const serviceArea = await companyService.getServiceArea(companyIdOf(req), req.params.id);
  res
    .status(200)
    .json({ success: true, data: { serviceArea }, message: 'محدوده فعالیت دریافت شد.' });
}

export async function createServiceArea(req: Request, res: Response) {
  const errors = validateServiceAreaInput(req.body);
  throwIfInvalid(errors);

  const { name, geometry, centerLat, centerLng } = req.body;
  const serviceArea = await companyService.createServiceArea(
    companyIdOf(req),
    { name, geometry, centerLat, centerLng },
    req.user!.userId,
  );

  res
    .status(201)
    .json({ success: true, data: { serviceArea }, message: 'محدوده فعالیت با موفقیت ثبت شد.' });
}

export async function updateServiceArea(req: Request, res: Response) {
  const errors = validateServiceAreaInput(req.body);
  throwIfInvalid(errors);

  const { name, geometry, centerLat, centerLng } = req.body;
  const serviceArea = await companyService.updateServiceArea(
    companyIdOf(req),
    req.params.id,
    { name, geometry, centerLat, centerLng },
    req.user!.userId,
  );

  res.status(200).json({
    success: true,
    data: { serviceArea },
    message: 'محدوده فعالیت با موفقیت به‌روزرسانی شد.',
  });
}

export async function deleteServiceArea(req: Request, res: Response) {
  await companyService.deleteServiceArea(companyIdOf(req), req.params.id, req.user!.userId);
  res.status(200).json({ success: true, data: null, message: 'محدوده فعالیت حذف شد.' });
}

// Phase 6: فعال/غیرفعال کردن یک محدوده فعالیت
export async function updateServiceAreaStatus(req: Request, res: Response) {
  const errors = validateServiceAreaStatusInput(req.body);
  throwIfInvalid(errors);

  const serviceArea = await companyService.updateServiceAreaStatus(
    companyIdOf(req),
    req.params.id,
    req.body.status,
    req.user!.userId,
  );

  res.status(200).json({
    success: true,
    data: { serviceArea },
    message: 'وضعیت محدوده فعالیت به‌روزرسانی شد.',
  });
}

// ---------- Applications ----------

export async function getApplication(req: Request, res: Response) {
  const result = await companyService.getApplicationDetail(companyIdOf(req), req.params.id);
  res.status(200).json({ success: true, data: result, message: 'اطلاعات درخواست دریافت شد.' });
}

export async function viewApplication(req: Request, res: Response) {
  const result = await companyService.viewApplication(
    companyIdOf(req),
    req.params.id,
    req.user!.userId,
  );
  res.status(200).json({ success: true, data: result, message: 'درخواست مشاهده شد.' });
}

export async function approveApplication(req: Request, res: Response) {
  const result = await companyService.approveApplication(
    companyIdOf(req),
    req.params.id,
    req.user!.userId,
  );
  res.status(200).json({ success: true, data: result, message: 'درخواست با موفقیت تأیید شد.' });
}

export async function rejectApplication(req: Request, res: Response) {
  const errors = validateRejectInput(req.body);
  throwIfInvalid(errors);

  const result = await companyService.rejectApplication(
    companyIdOf(req),
    req.params.id,
    req.body.reason,
    req.user!.userId,
  );
  res.status(200).json({ success: true, data: result, message: 'درخواست با موفقیت رد شد.' });
}

/// ---------- Dashboard ----------

export async function getDashboardStats(req: Request, res: Response) {
  const stats = await companyService.getDashboardStats(companyIdOf(req));
  res.status(200).json({
    success: true,
    data: { stats },
    message: 'آمار داشبورد دریافت شد.',
  });
}

// ---------- Applications (با Pagination و فیلتر) ----------

export async function listApplications(req: Request, res: Response) {
  const page = req.query.page ? Number(req.query.page) : 1;
  const pageSize = req.query.pageSize ? Number(req.query.pageSize) : 10;
  const status = (req.query.status as string) || null;
  const search = (req.query.search as string) || null;

  const validStatuses = ['PENDING', 'VIEWED', 'APPROVED', 'REJECTED', 'CLOSED'];
  const statusFilter =
    status && validStatuses.includes(status)
      ? (status as 'PENDING' | 'VIEWED' | 'APPROVED' | 'REJECTED' | 'CLOSED')
      : null;

  const result = await companyService.listMyApplications(companyIdOf(req), {
    page: Number.isFinite(page) ? page : 1,
    pageSize: Number.isFinite(pageSize) ? pageSize : 10,
    status: statusFilter,
    search: search?.trim() || null,
  });

  res.status(200).json({
    success: true,
    data: result,
    message: 'لیست درخواست‌های ارسال‌شده دریافت شد.',
  });
}
