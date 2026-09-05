import bcrypt from 'bcrypt';
import { prisma } from '../../config/prisma';
import { AppError } from '../../middlewares/error.middleware';
import { signToken } from '../../utils/jwt';

const SALT_ROUNDS = 10;

export interface RegisterInput {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

// Phase 5.5: ثبت‌نام شرکت
export interface RegisterCompanyInput {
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

function toPublicUser(user: {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: string;
  isActive: boolean;
  createdAt: Date;
  companyId?: string | null;
}) {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    phone: user.phone,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
    companyId: user.companyId ?? null,
  };
}

export async function registerUser(input: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new AppError(409, 'EMAIL_ALREADY_EXISTS', 'این ایمیل قبلاً ثبت‌نام کرده است.');
  }

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);

  // نقش ثبت‌نام عمومی همیشه APPLICANT است. نقش‌های EXPERT/ADMIN فقط توسط Admin
  // در فازهای بعدی قابل تخصیص هستند. ثبت‌نام COMPANY از مسیر جداگانه انجام می‌شود.
  const user = await prisma.user.create({
    data: {
      email: input.email,
      passwordHash,
      fullName: input.fullName,
      phone: input.phone,
      role: 'APPLICANT',
    },
  });

  const token = signToken({ userId: user.id, role: user.role });
  return { user: toPublicUser(user), token };
}

// Phase 5.5: ثبت‌نام شرکت — یک User با نقش COMPANY و یک Company جدید با وضعیت PENDING
// به‌صورت اتمیک (Transaction) ایجاد می‌شود.
export async function registerCompany(input: RegisterCompanyInput) {
  const existingUser = await prisma.user.findUnique({ where: { email: input.email } });
  if (existingUser) {
    throw new AppError(409, 'EMAIL_ALREADY_EXISTS', 'این ایمیل قبلاً ثبت‌نام کرده است.');
  }

  const existingByRegNumber = await prisma.company.findUnique({
    where: { registrationNumber: input.registrationNumber },
  });
  if (existingByRegNumber) {
    throw new AppError(
      409,
      'REGISTRATION_NUMBER_TAKEN',
      'این شماره ثبت شرکت قبلاً استفاده شده است.',
    );
  }

  const existingByNationalId = await prisma.company.findUnique({
    where: { nationalId: input.nationalId },
  });
  if (existingByNationalId) {
    throw new AppError(409, 'NATIONAL_ID_TAKEN', 'این شناسه ملی قبلاً استفاده شده است.');
  }

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);

  const { user, company } = await prisma.$transaction(async (tx) => {
    const createdCompany = await tx.company.create({
      data: {
        name: input.companyName,
        registrationNumber: input.registrationNumber,
        nationalId: input.nationalId,
        phone: input.companyPhone,
        email: input.companyEmail,
        address: input.address,
        description: input.description,
        status: 'PENDING',
      },
    });

    const createdUser = await tx.user.create({
      data: {
        email: input.email,
        passwordHash,
        fullName: input.fullName,
        phone: input.phone,
        role: 'COMPANY',
        companyId: createdCompany.id,
      },
    });

    return { user: createdUser, company: createdCompany };
  });

  const token = signToken({ userId: user.id, role: user.role, companyId: company.id });
  return { user: toPublicUser({ ...user, companyId: company.id }), company, token };
}

export async function loginUser(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'ایمیل یا رمز عبور اشتباه است.');
  }

  if (!user.isActive) {
    throw new AppError(403, 'ACCOUNT_DISABLED', 'حساب کاربری شما غیرفعال شده است.');
  }

  const isMatch = await bcrypt.compare(input.password, user.passwordHash);
  if (!isMatch) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'ایمیل یا رمز عبور اشتباه است.');
  }

  const token = signToken({ userId: user.id, role: user.role, companyId: user.companyId });
  return { user: toPublicUser(user), token };
}

export async function getUserById(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError(404, 'USER_NOT_FOUND', 'کاربر یافت نشد.');
  }
  return toPublicUser(user);
}
