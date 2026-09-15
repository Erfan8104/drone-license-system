import { Request, Response } from 'express';
import * as friendsService from './friends.service';
import { throwIfInvalid, validateFriendInput } from './friends.validation';
import { toFriendPublicUrl } from '../../config/upload';

type UploadFields = {
  nationalIdImage?: Express.Multer.File[];
  licenseImage?: Express.Multer.File[];
};

function collectImages(ownerId: string, files: UploadFields): friendsService.FriendImageInput[] {
  const images: friendsService.FriendImageInput[] = [];

  (files.nationalIdImage ?? []).forEach((file) => {
    images.push({ type: 'NATIONAL_ID_CARD', url: toFriendPublicUrl(ownerId, file.filename) });
  });
  (files.licenseImage ?? []).forEach((file) => {
    images.push({ type: 'LICENSE', url: toFriendPublicUrl(ownerId, file.filename) });
  });

  return images;
}

export async function listFriends(req: Request, res: Response) {
  const ownerId = req.user!.userId;
  const friends = await friendsService.listMyFriends(ownerId);

  res.status(200).json({
    success: true,
    data: { items: friends },
    message: 'لیست دوستان دریافت شد.',
  });
}

export async function getFriend(req: Request, res: Response) {
  const ownerId = req.user!.userId;
  const friend = await friendsService.getFriendById(ownerId, req.params.id);

  res.status(200).json({
    success: true,
    data: { friend },
    message: 'اطلاعات دوست دریافت شد.',
  });
}

export async function createFriend(req: Request, res: Response) {
  const body = req.body as Record<string, string>;
  const errors = validateFriendInput(body);
  throwIfInvalid(errors);

  const ownerId = req.user!.userId;
  const { firstName, lastName, nationalId, birthDate, phone, address } = body;

  const files = (req.files ?? {}) as UploadFields;
  const images = collectImages(ownerId, files);

  const friend = await friendsService.createFriend(
    ownerId,
    {
      firstName,
      lastName,
      nationalId,
      birthDate: new Date(birthDate),
      phone,
      address: address || null,
    },
    images,
  );

  res.status(201).json({
    success: true,
    data: { friend },
    message: 'دوست با موفقیت ثبت شد.',
  });
}

export async function updateFriend(req: Request, res: Response) {
  const body = req.body as Record<string, any>;
  const errors = validateFriendInput(body, true);
  throwIfInvalid(errors);

  const ownerId = req.user!.userId;
  const files = (req.files ?? {}) as UploadFields;
  const images = collectImages(ownerId, files);

  const { birthDate, ...rest } = body;

  const friend = await friendsService.updateFriend(
    ownerId,
    req.params.id,
    {
      ...rest,
      birthDate: birthDate ? new Date(birthDate) : undefined,
    },
    images,
  );

  res.status(200).json({
    success: true,
    data: { friend },
    message: 'اطلاعات دوست با موفقیت به‌روزرسانی شد.',
  });
}

export async function deleteFriendImage(req: Request, res: Response) {
  const ownerId = req.user!.userId;
  await friendsService.deleteFriendImage(ownerId, req.params.id, req.params.imageId);

  res.status(200).json({
    success: true,
    data: null,
    message: 'تصویر با موفقیت حذف شد.',
  });
}

export async function deleteFriend(req: Request, res: Response) {
  const ownerId = req.user!.userId;
  await friendsService.deleteFriend(ownerId, req.params.id);

  res.status(200).json({
    success: true,
    data: null,
    message: 'دوست با موفقیت حذف شد.',
  });
}
