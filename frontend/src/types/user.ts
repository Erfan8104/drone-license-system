export type UserRole = 'APPLICANT' | 'EXPERT' | 'ADMIN' | 'COMPANY';

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  // Phase 5.5: فقط برای کاربران با نقش COMPANY مقدار دارد.
  companyId?: string | null;
}

export interface AuthResponse {
  user: User;
  token: string;
}
