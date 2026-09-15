import fs from 'fs';
import path from 'path';
import { prisma } from '../../config/prisma';
import { AppError } from '../../middlewares/error.middleware';

export interface FriendInput {
  firstName: string;
  lastName: string;
  nationalId: string;
  birthDate: Date;
  phone: string;
  address?: string | null;
}

export interface FriendImageInput {
  type: 'NATIONAL_ID_CARD' | 'LICENSE';
  url: string;
}

export async function listMyFriends(ownerId: string) {
  return prisma.friend.findMany({
    where: { ownerId },
    include: { images: true },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getFriendById(ownerId: string, friendId: string) {
  const friend = await prisma.friend.findUnique({
    where: { id: friendId },
    include: { images: true },
  });
  if (!friend) {
    throw new AppError(404, 'FRIEND_NOT_FOUND', 'دوست یافت نشد.');
  }
  if (friend.ownerId !== ownerId) {
    throw new AppError(403, 'FORBIDDEN', 'شما به این دوست دسترسی ندارید.');
  }
  return friend;
}

async function assertUniqueNationalId(ownerId: string, nationalId?: string, excludeId?: string) {
  if (!nationalId) return;

  const existing = await prisma.friend.findUnique({
    where: { ownerId_nationalId: { ownerId, nationalId } },
  });
  if (existing && existing.id !== excludeId) {
    throw new AppError(409, 'UNIQUE_VIOLATION', 'دوستی با این کد ملی قبلاً ثبت شده است.');
  }
}

export async function createFriend(
  ownerId: string,
  input: FriendInput,
  images: FriendImageInput[],
) {
  await assertUniqueNationalId(ownerId, input.nationalId);

  return prisma.friend.create({
    data: {
      ...input,
      ownerId,
      address: input.address ?? null,
      images: images.length
        ? { create: images.map((img) => ({ type: img.type, url: img.url })) }
        : undefined,
    },
    include: { images: true },
  });
}

export async function updateFriend(
  ownerId: string,
  friendId: string,
  input: Partial<FriendInput>,
  newImages: FriendImageInput[],
) {
  await getFriendById(ownerId, friendId);
  await assertUniqueNationalId(ownerId, input.nationalId, friendId);

  return prisma.friend.update({
    where: { id: friendId },
    data: {
      ...input,
      address: input.address ?? null,
      images: newImages.length
        ? { create: newImages.map((img) => ({ type: img.type, url: img.url })) }
        : undefined,
    },
    include: { images: true },
  });
}

export async function deleteFriendImage(ownerId: string, friendId: string, imageId: string) {
  const friend = await getFriendById(ownerId, friendId);
  const image = friend.images.find((img) => img.id === imageId);
  if (!image) {
    throw new AppError(404, 'IMAGE_NOT_FOUND', 'تصویر یافت نشد.');
  }

  await prisma.friendImage.delete({ where: { id: imageId } });

  const filePath = path.join(process.cwd(), image.url.replace(/^\//, ''));
  fs.unlink(filePath, () => {});
}

export async function deleteFriend(ownerId: string, friendId: string) {
  const friend = await getFriendById(ownerId, friendId);
  await prisma.friend.delete({ where: { id: friendId } });

  friend.images.forEach((image) => {
    const filePath = path.join(process.cwd(), image.url.replace(/^\//, ''));
    fs.unlink(filePath, () => {});
  });
}
