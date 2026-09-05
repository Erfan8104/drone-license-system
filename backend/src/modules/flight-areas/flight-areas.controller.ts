import { Request, Response } from 'express';
import * as flightAreasService from './flight-areas.service';
import { throwIfInvalid, validateFlightAreaInput } from './flight-areas.validation';

export async function getFlightArea(req: Request, res: Response) {
  const applicantId = req.user!.userId;
  const flightArea = await flightAreasService.getFlightArea(applicantId, req.params.id);

  res.status(200).json({
    success: true,
    data: { flightArea },
    message: flightArea ? 'محدوده پرواز دریافت شد.' : 'هنوز محدوده پروازی ثبت نشده است.',
  });
}

export async function upsertFlightArea(req: Request, res: Response) {
  const errors = validateFlightAreaInput(req.body);
  throwIfInvalid(errors);

  const applicantId = req.user!.userId;
  const { geometry, centerLat, centerLng } = req.body;
  const flightArea = await flightAreasService.upsertFlightArea(applicantId, req.params.id, {
    geometry,
    centerLat,
    centerLng,
  });

  res.status(200).json({
    success: true,
    data: { flightArea },
    message: 'محدوده پرواز با موفقیت ذخیره شد.',
  });
}

export async function deleteFlightArea(req: Request, res: Response) {
  const applicantId = req.user!.userId;
  await flightAreasService.deleteFlightArea(applicantId, req.params.id);

  res.status(200).json({
    success: true,
    data: null,
    message: 'محدوده پرواز حذف شد.',
  });
}
