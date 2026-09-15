import api from './api';
import type { ApiSuccess } from '@/types/api';
import type { Friend } from '@/types/friend';

export interface FriendFormInput {
  firstName: string;
  lastName: string;
  nationalId: string;
  birthDate: string; // فرمت YYYY-MM-DD
  phone: string;
  address?: string;
  nationalIdImage?: File | null;
  licenseImage?: File | null;
}

export function resolveAssetUrl(url: string): string {
  const base = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000/api').replace(
    /\/api\/?$/,
    '',
  );
  return `${base}${url}`;
}

function buildFormData(input: Partial<FriendFormInput>): FormData {
  const formData = new FormData();

  const scalarFields: (keyof FriendFormInput)[] = [
    'firstName',
    'lastName',
    'nationalId',
    'birthDate',
    'phone',
    'address',
  ];

  scalarFields.forEach((key) => {
    const value = input[key];
    if (value !== undefined && value !== null && value !== '') {
      formData.append(key, String(value));
    }
  });

  if (input.nationalIdImage) formData.append('nationalIdImage', input.nationalIdImage);
  if (input.licenseImage) formData.append('licenseImage', input.licenseImage);

  return formData;
}

export async function listFriends(): Promise<Friend[]> {
  const res = await api.get<ApiSuccess<{ items: Friend[] }>>('/friends');
  return res.data.data.items;
}

export async function getFriend(id: string): Promise<Friend> {
  const res = await api.get<ApiSuccess<{ friend: Friend }>>(`/friends/${id}`);
  return res.data.data.friend;
}

export async function createFriend(input: FriendFormInput): Promise<Friend> {
  const formData = buildFormData(input);
  const res = await api.post<ApiSuccess<{ friend: Friend }>>('/friends', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.data.friend;
}

export async function updateFriend(id: string, input: Partial<FriendFormInput>): Promise<Friend> {
  const formData = buildFormData(input);
  const res = await api.patch<ApiSuccess<{ friend: Friend }>>(`/friends/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.data.friend;
}

export async function deleteFriendImage(friendId: string, imageId: string): Promise<void> {
  await api.delete(`/friends/${friendId}/images/${imageId}`);
}

export async function deleteFriend(id: string): Promise<void> {
  await api.delete(`/friends/${id}`);
}
