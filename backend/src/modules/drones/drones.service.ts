import fs from 'fs';
import path from 'path';
import { prisma } from '../../config/prisma';
import { AppError } from '../../middlewares/error.middleware';
import { UPLOAD_ROOT } from '../../config/upload';

export interface DroneInput {
  droneType: string;
  model: string;
  serialNumber: string;
  bodySerialNumber: string;
  controllerSerialNumber: string;
  registrationNumber?: string | null;
  manufacturer: string;
  weightKg?: number | null;
  maxAltitudeM?: number | null;
  rangeKm?: number | null;
}

export interface DroneImageInput {
  type: 'SERIAL_LABEL' | 'PROPELLER' | 'OVERALL';
  url: string;
}

export async function listMyDrones(ownerId: string) {
  return prisma.drone.findMany({
    where: { ownerId },
    include: { images: true },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getDroneById(ownerId: string, droneId: string) {
  const drone = await prisma.drone.findUnique({
    where: { id: droneId },
    include: { images: true },
  });
  if (!drone) {
    throw new AppError(404, 'DRONE_NOT_FOUND', 'پهپاد یافت نشد.');
  }
  if (drone.ownerId !== ownerId) {
    throw new AppError(403, 'FORBIDDEN', 'شما به این پهپاد دسترسی ندارید.');
  }
  return drone;
}

async function assertUniqueFields(
  serialNumber?: string,
  bodySerialNumber?: string,
  controllerSerialNumber?: string,
  registrationNumber?: string | null,
  excludeId?: string,
) {
  const checks = [
    { field: 'serialNumber', value: serialNumber },
    { field: 'bodySerialNumber', value: bodySerialNumber },
    { field: 'controllerSerialNumber', value: controllerSerialNumber },
    { field: 'registrationNumber', value: registrationNumber },
  ];

  for (const check of checks) {
    if (check.value) {
      const existing = await prisma.drone.findUnique({
        where: { [check.field]: check.value },
      });
      if (existing && existing.id !== excludeId) {
        throw new AppError(409, 'UNIQUE_VIOLATION', `این ${check.field} قبلاً ثبت شده است.`);
      }
    }
  }
}

export async function createDrone(ownerId: string, input: DroneInput, images: DroneImageInput[]) {
  await assertUniqueFields(
    input.serialNumber,
    input.bodySerialNumber,
    input.controllerSerialNumber,
    input.registrationNumber,
  );

  return prisma.drone.create({
    data: {
      ...input,
      ownerId,
      weightKg: input.weightKg ?? null,
      maxAltitudeM: input.maxAltitudeM ?? null,
      images: images.length
        ? { create: images.map((img) => ({ type: img.type, url: img.url })) }
        : undefined,
    },
    include: { images: true },
  });
}

export async function updateDrone(
  ownerId: string,
  droneId: string,
  input: Partial<DroneInput>,
  newImages: DroneImageInput[],
) {
  await getDroneById(ownerId, droneId);
  await assertUniqueFields(
    input.serialNumber,
    input.bodySerialNumber,
    input.controllerSerialNumber,
    input.registrationNumber,
    droneId,
  );

  return prisma.drone.update({
    where: { id: droneId },
    data: {
      ...input,
      verificationStatus: 'PENDING',
      weightKg: input.weightKg ?? null,
      maxAltitudeM: input.maxAltitudeM ?? null,
      images: newImages.length
        ? { create: newImages.map((img) => ({ type: img.type, url: img.url })) }
        : undefined,
    },
    include: { images: true },
  });
}

export async function deleteDroneImage(ownerId: string, droneId: string, imageId: string) {
  const drone = await getDroneById(ownerId, droneId);
  const image = drone.images.find((img) => img.id === imageId);
  if (!image) {
    throw new AppError(404, 'IMAGE_NOT_FOUND', 'تصویر یافت نشد.');
  }

  await prisma.droneImage.delete({ where: { id: imageId } });

  const filePath = path.join(process.cwd(), image.url.replace(/^\//, ''));
  fs.unlink(filePath, () => {});
}

export async function deleteDrone(ownerId: string, droneId: string) {
  const drone = await getDroneById(ownerId, droneId);
  await prisma.drone.delete({ where: { id: droneId } });

  drone.images.forEach((image) => {
    const filePath = path.join(process.cwd(), image.url.replace(/^\//, ''));
    fs.unlink(filePath, () => {});
  });
}
