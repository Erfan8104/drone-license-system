import { Request, Response } from 'express';
import * as applicationsService from './applications.service';
import { throwIfInvalid, validateDraftInput } from './applications.validation';
import { createLicenseApplication } from './applications.service';

export async function listApplications(req: Request, res: Response) {
  const applicantId = req.user!.userId;
  const applications = await applicationsService.listMyApplications(applicantId);

  res.status(200).json({
    success: true,
    data: { items: applications },
    message: 'لیست درخواست‌ها دریافت شد.',
  });
}
export async function submitApplicationHandler(req: Request, res: Response) {
  try {
    // فرض بر این است که شناسه کاربر از طریق توکن احراز هویت (Middleware) تزریق شده است
    const userId = (req as any).user.id;

    const applicationData = {
      userId,
      ...req.body,
    };

    const newApplication = await createLicenseApplication(applicationData);

    return res.status(201).json({
      success: true,
      message: 'درخواست مجوز پرواز با موفقیت ثبت شد.',
      data: newApplication,
    });
  } catch (error: any) {
    console.error('Error submitting application:', error);
    return res.status(500).json({
      success: false,
      message: 'خطایی در ثبت درخواست رخ داد.',
      error: error.message,
    });
  }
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
