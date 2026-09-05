import { prisma } from '../../config/prisma';
import { AppError } from '../../middlewares/error.middleware';

export interface DroneInput {
  model: string;
  serialNumber: string;
  manufacturer: string;
  weightKg: number;
  maxAltitudeM: number;
}

export async function listMyDrones(ownerId: string) {
  return prisma.drone.findMany({
    where: { ownerId },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getDroneById(ownerId: string, droneId: string) {
  const drone = await prisma.drone.findUnique({ where: { id: droneId } });
  if (!drone) {
    throw new AppError(404, 'DRONE_NOT_FOUND', 'پهپاد یافت نشد.');
  }
  if (drone.ownerId !== ownerId) {
    throw new AppError(403, 'FORBIDDEN', 'شما به این پهپاد دسترسی ندارید.');
  }
  return drone;
}

export async function createDrone(ownerId: string, input: DroneInput) {
  const existing = await prisma.drone.findUnique({
    where: { serialNumber: input.serialNumber },
  });
  if (existing) {
    throw new AppError(409, 'SERIAL_NUMBER_TAKEN', 'این شماره سریال قبلاً ثبت شده است.');
  }

  return prisma.drone.create({
    data: { ...input, ownerId },
  });
}

export async function updateDrone(
  ownerId: string,
  droneId: string,
  input: Partial<DroneInput>,
) {
  // بررسی مالکیت
  await getDroneById(ownerId, droneId);

  if (input.serialNumber) {
    const existing = await prisma.drone.findUnique({
      where: { serialNumber: input.serialNumber },
    });
    if (existing && existing.id !== droneId) {
      throw new AppError(409, 'SERIAL_NUMBER_TAKEN', 'این شماره سریال قبلاً ثبت شده است.');
    }
  }

  // هرگونه ویرایش، وضعیت تأیید پهپاد را به «در انتظار بررسی» بازمی‌گرداند
  return prisma.drone.update({
    where: { id: droneId },
    data: { ...input, verificationStatus: 'PENDING' },
  });
}

export async function deleteDrone(ownerId: string, droneId: string) {
  await getDroneById(ownerId, droneId);
  await prisma.drone.delete({ where: { id: droneId } });
}
