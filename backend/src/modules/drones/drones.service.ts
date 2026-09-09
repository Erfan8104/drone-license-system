import fs from 'fs';
import path from 'path';
import { prisma } from '../../config/prisma';
import { AppError } from '../../middlewares/error.middleware';
import { UPLOAD_ROOT } from '../../config/upload';

export interface DroneInput {
  droneType: string;
  model: string;
  serialNumber: string;
  registrationNumber?: string | null;
  manufacturer: string;
  weightKg: number;
  maxAltitudeM: number;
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
  registrationNumber?: string | null,
  excludeId?: string,
) {
  if (serialNumber) {
    const existing = await prisma.drone.findUnique({ where: { serialNumber } });
    if (existing && existing.id !== excludeId) {
      throw new AppError(409, 'SERIAL_NUMBER_TAKEN', 'این شماره سریال قبلاً ثبت شده است.');
    }
  }
  if (registrationNumber) {
    const existing = await prisma.drone.findUnique({ where: { registrationNumber } });
    if (existing && existing.id !== excludeId) {
      throw new AppError(409, 'REGISTRATION_NUMBER_TAKEN', 'این شماره ثبت قبلاً ثبت شده است.');
    }
  }
}

export async function createDrone(ownerId: string, input: DroneInput, images: DroneImageInput[]) {
  await assertUniqueFields(input.serialNumber, input.registrationNumber);

  return prisma.drone.create({
    data: {
      ...input,
      ownerId,
      images: images.length
        ? {
            create: images.map((img) => ({ type: img.type, url: img.url })),
          }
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
  // بررسی مالکیت
  await getDroneById(ownerId, droneId);
  await assertUniqueFields(input.serialNumber, input.registrationNumber, droneId);

  return prisma.drone.update({
    where: { id: droneId },
    data: {
      ...input,
      // هرگونه ویرایش، وضعیت تأیید پهپاد را به «در انتظار بررسی» بازمی‌گرداند
      verificationStatus: 'PENDING',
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

  // حذف فایل فیزیکی (در صورت خطا، فرآیند را متوقف نمی‌کنیم)
  const filePath = path.join(process.cwd(), image.url.replace(/^\//, ''));
  fs.unlink(filePath, () => {});
}

export async function deleteDrone(ownerId: string, droneId: string) {
  const drone = await getDroneById(ownerId, droneId);
  await prisma.drone.delete({ where: { id: droneId } });

  // پاک‌سازی پوشه‌ی تصاویر این پهپاد در صورت وجود (best-effort)
  drone.images.forEach((image) => {
    const filePath = path.join(process.cwd(), image.url.replace(/^\//, ''));
    fs.unlink(filePath, () => {});
  });
}
