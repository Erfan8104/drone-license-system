import { Request, Response } from 'express';
import * as dronesService from './drones.service';
import { throwIfInvalid, validateDroneInput } from './drones.validation';
import { toPublicUrl } from '../../config/upload';

type UploadFields = {
  serialImage?: Express.Multer.File[];
  propellerImages?: Express.Multer.File[];
  overallImage?: Express.Multer.File[];
};

function parseNumericFields(body: Record<string, any>) {
  const parsed: Record<string, any> = { ...body };
  ['weightKg', 'maxAltitudeM', 'rangeKm'].forEach((key) => {
    if (parsed[key] !== undefined && parsed[key] !== '') {
      parsed[key] = Number(parsed[key]);
    } else if (parsed[key] === '') {
      parsed[key] = undefined;
    }
  });
  return parsed;
}

function collectImages(ownerId: string, files: UploadFields): dronesService.DroneImageInput[] {
  const images: dronesService.DroneImageInput[] = [];

  (files.serialImage ?? []).forEach((file) => {
    images.push({ type: 'SERIAL_LABEL', url: toPublicUrl(ownerId, file.filename) });
  });
  (files.propellerImages ?? []).forEach((file) => {
    images.push({ type: 'PROPELLER', url: toPublicUrl(ownerId, file.filename) });
  });
  (files.overallImage ?? []).forEach((file) => {
    images.push({ type: 'OVERALL', url: toPublicUrl(ownerId, file.filename) });
  });

  return images;
}

export async function listDrones(req: Request, res: Response) {
  const ownerId = req.user!.userId;
  const drones = await dronesService.listMyDrones(ownerId);

  res.status(200).json({
    success: true,
    data: { items: drones },
    message: 'لیست پهپادها دریافت شد.',
  });
}

export async function getDrone(req: Request, res: Response) {
  const ownerId = req.user!.userId;
  const drone = await dronesService.getDroneById(ownerId, req.params.id);

  res.status(200).json({
    success: true,
    data: { drone },
    message: 'اطلاعات پهپاد دریافت شد.',
  });
}

export async function createDrone(req: Request, res: Response) {
  const body = parseNumericFields(req.body);
  const errors = validateDroneInput(body);
  throwIfInvalid(errors);

  const ownerId = req.user!.userId;
  const {
    droneType,
    model,
    serialNumber,
    bodySerialNumber,
    controllerSerialNumber,
    registrationNumber,
    manufacturer,
    weightKg,
    maxAltitudeM,
    rangeKm,
  } = body;

  const files = (req.files ?? {}) as UploadFields;
  const images = collectImages(ownerId, files);

  const drone = await dronesService.createDrone(
    ownerId,
    {
      droneType,
      model,
      serialNumber,
      bodySerialNumber,
      controllerSerialNumber,
      registrationNumber: registrationNumber || null,
      manufacturer,
      weightKg,
      maxAltitudeM,
      rangeKm: rangeKm ?? null,
    },
    images,
  );

  res.status(201).json({
    success: true,
    data: { drone },
    message: 'پهپاد با موفقیت ثبت شد.',
  });
}

export async function updateDrone(req: Request, res: Response) {
  const body = parseNumericFields(req.body);
  const errors = validateDroneInput(body, true);
  throwIfInvalid(errors);

  const ownerId = req.user!.userId;
  const files = (req.files ?? {}) as UploadFields;
  const images = collectImages(ownerId, files);

  const drone = await dronesService.updateDrone(ownerId, req.params.id, body, images);

  res.status(200).json({
    success: true,
    data: { drone },
    message: 'پهپاد با موفقیت به‌روزرسانی شد.',
  });
}

export async function deleteDroneImage(req: Request, res: Response) {
  const ownerId = req.user!.userId;
  await dronesService.deleteDroneImage(ownerId, req.params.id, req.params.imageId);

  res.status(200).json({
    success: true,
    data: null,
    message: 'تصویر با موفقیت حذف شد.',
  });
}

export async function deleteDrone(req: Request, res: Response) {
  const ownerId = req.user!.userId;
  await dronesService.deleteDrone(ownerId, req.params.id);

  res.status(200).json({
    success: true,
    data: null,
    message: 'پهپاد با موفقیت حذف شد.',
  });
}
