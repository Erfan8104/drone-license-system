import api from './api';
import type { ApiSuccess } from '@/types/api';
import type { ApplicantProfile } from '@/types/drone';

export interface ProfilePayload {
  nationalId?: string;
  address?: string;
  city?: string;
  postalCode?: string;
}

export interface MyProfileData {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: string;
  profile: ApplicantProfile | null;
}

export async function getMyProfile(): Promise<MyProfileData> {
  const res = await api.get<ApiSuccess<MyProfileData>>('/users/me/profile');
  return res.data.data;
}

export async function updateMyProfile(payload: ProfilePayload): Promise<ApplicantProfile> {
  const res = await api.patch<ApiSuccess<{ profile: ApplicantProfile }>>(
    '/users/me/profile',
    payload,
  );
  return res.data.data.profile;
}
