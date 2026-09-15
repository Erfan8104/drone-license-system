export type FriendImageType = 'NATIONAL_ID_CARD' | 'LICENSE';

export interface FriendImage {
  id: string;
  friendId: string;
  type: FriendImageType;
  url: string;
  createdAt: string;
}

export interface Friend {
  id: string;
  ownerId: string;
  firstName: string;
  lastName: string;
  nationalId: string;
  birthDate: string;
  phone: string;
  address: string | null;
  images: FriendImage[];
  createdAt: string;
  updatedAt: string;
}

export const FRIEND_IMAGE_LABELS: Record<FriendImageType, string> = {
  NATIONAL_ID_CARD: 'کارت ملی',
  LICENSE: 'گواهینامه',
};
