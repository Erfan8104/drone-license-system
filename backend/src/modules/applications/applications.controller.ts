import { Request, Response } from 'express';
import * as applicationsService from './applications.service';
import { throwIfInvalid, validateDraftInput } from './applications.validation';

export async function listApplications(req: Request, res: Response) {
  const applicantId = req.user!.userId;
  const applications = await applicationsService.listMyApplications(applicantId);

  res.status(200).json({
    success: true,
    data: { items: applications },
    message: 'لیست درخواست‌ها دریافت شد.',
  });
}

export async function getApplication(req: Request, res: Response) {
  const applicantId = req.user!.userId;
  const application = await applicationsService.getApplicationById(applicantId, req.params.id);

  res.status(200).json({
    success: true,
    data: { application },
    message: 'اطلاعات درخواست دریافت شد.',
  });
}

export async function createApplication(req: Request, res: Response) {
  const errors = validateDraftInput(req.body);
  throwIfInvalid(errors);

  const applicantId = req.user!.userId;
  const application = await applicationsService.createDraft(applicantId, req.body);

  res.status(201).json({
    success: true,
    data: { application },
    message: 'پیش‌نویس درخواست ایجاد شد.',
  });
}

export async function updateApplication(req: Request, res: Response) {
  const errors = validateDraftInput(req.body);
  throwIfInvalid(errors);

  const applicantId = req.user!.userId;
  const application = await applicationsService.updateDraft(applicantId, req.params.id, req.body);

  res.status(200).json({
    success: true,
    data: { application },
    message: 'درخواست با موفقیت به‌روزرسانی شد.',
  });
}

export async function deleteApplication(req: Request, res: Response) {
  const applicantId = req.user!.userId;
  await applicationsService.deleteDraft(applicantId, req.params.id);

  res.status(200).json({
    success: true,
    data: null,
    message: 'درخواست با موفقیت حذف شد.',
  });
}

export async function submitApplication(req: Request, res: Response) {
  const applicantId = req.user!.userId;
  const application = await applicationsService.submitApplication(applicantId, req.params.id);

  res.status(200).json({
    success: true,
    data: { application },
    message: 'درخواست با موفقیت ارسال شد.',
  });
}
