import api from './api';
import type { ApiSuccess } from '@/types/api';
import type { AuthResponse, User } from '@/types/user';
import type { Company } from '@/types/company';

export interface RegisterPayload {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

// Phase 5.5: ثبت‌نام شرکت
export interface RegisterCompanyPayload {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  companyName: string;
  registrationNumber: string;
  nationalId: string;
  companyPhone?: string;
  companyEmail?: string;
  address?: string;
  description?: string;
}

export interface RegisterCompanyResponse extends AuthResponse {
  company: Company;
}

export async function register(payload: RegisterPayload): Promise<AuthResponse> {
  const res = await api.post<ApiSuccess<AuthResponse>>('/auth/register', payload);
  return res.data.data;
}

// Phase 5.5
export async function registerCompany(
  payload: RegisterCompanyPayload,
): Promise<RegisterCompanyResponse> {
  const res = await api.post<ApiSuccess<RegisterCompanyResponse>>(
    '/auth/register/company',
    payload,
  );
  return res.data.data;
}

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  const res = await api.post<ApiSuccess<AuthResponse>>('/auth/login', payload);
  return res.data.data;
}

export async function fetchMe(): Promise<User> {
  const res = await api.get<ApiSuccess<{ user: User }>>('/auth/me');
  return res.data.data.user;
}
