import { Request, Response } from 'express';
import * as dronesService from './drones.service';
import { throwIfInvalid, validateDroneInput } from './drones.validation';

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
  const errors = validateDroneInput(req.body);
  throwIfInvalid(errors);

  const ownerId = req.user!.userId;
  const { model, serialNumber, manufacturer, weightKg, maxAltitudeM } = req.body;

  const drone = await dronesService.createDrone(ownerId, {
    model,
    serialNumber,
    manufacturer,
    weightKg,
    maxAltitudeM,
  });

  res.status(201).json({
    success: true,
    data: { drone },
    message: 'پهپاد با موفقیت ثبت شد.',
  });
}

export async function updateDrone(req: Request, res: Response) {
  const errors = validateDroneInput(req.body, true);
  throwIfInvalid(errors);

  const ownerId = req.user!.userId;
  const drone = await dronesService.updateDrone(ownerId, req.params.id, req.body);

  res.status(200).json({
    success: true,
    data: { drone },
    message: 'پهپاد با موفقیت به‌روزرسانی شد.',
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
