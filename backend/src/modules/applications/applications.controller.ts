import { Request, Response } from 'express';
import * as applicationsService from './applications.service';
import { throwIfInvalid, validateDraftInput } from './applications.validation';
import { createLicenseApplication } from './applications.service';
import { toApplicationPublicUrl } from '../../config/upload';

function parseMultipartValue(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

function parseMultipartNumber(value: unknown): unknown {
  if (typeof value !== 'string' || value.trim() === '') return value;

  const parsed = Number(value);
  return Number.isNaN(parsed) ? value : parsed;
}

function normalizeApplicationInput(req: Request) {
  const input = { ...req.body } as Record<string, unknown>;
  input.teamMemberIds = parseMultipartValue(input.teamMemberIds);
  input.flightArea = parseMultipartValue(input.flightArea);
  input.maxAltitudeM = parseMultipartNumber(input.maxAltitudeM);

  const files = (req.files ?? {}) as Record<string, Express.Multer.File[]>;
  const fieldToUrl = {
    permitDocument: 'permitDocumentUrl',
    nationalCardDocument: 'nationalCardDocumentUrl',
    activityLicenseDocument: 'activityLicenseDocumentUrl',
  } as const;

  Object.entries(fieldToUrl).forEach(([fileField, urlField]) => {
    const file = files[fileField]?.[0];
    if (file) {
      input[urlField] = toApplicationPublicUrl(req.user!.userId, file.filename);
    }
  });

  return input;
}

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
  const input = normalizeApplicationInput(req);
  const errors = validateDraftInput(input);
  throwIfInvalid(errors);

  const applicantId = req.user!.userId;
  const application = await applicationsService.createDraft(applicantId, input);

  res.status(201).json({
    success: true,
    data: { application },
    message: 'پیش‌نویس درخواست ایجاد شد.',
  });
}

export async function updateApplication(req: Request, res: Response) {
  const input = normalizeApplicationInput(req);
  const errors = validateDraftInput(input);
  throwIfInvalid(errors);

  const applicantId = req.user!.userId;
  const application = await applicationsService.updateDraft(applicantId, req.params.id, input);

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
