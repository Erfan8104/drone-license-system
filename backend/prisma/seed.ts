// ===============================================
// SEED کامل Phase 6 - Drone License System
// تاریخ: ۱۴۰۴/۰۶/۱۵
// ===============================================

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🚀 شروع Seed سیستم لایسنس پهپاد...\n');

  // ====================== ۱. حساب ADMIN ======================
  const adminEmail = process.env.ADMIN_EMAIL ?? 'admin@drone-license.local';
  const adminPassword = process.env.ADMIN_PASSWORD ?? 'Admin123!';
  const adminName = process.env.ADMIN_FULL_NAME ?? 'مدیر سیستم';

  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 10);

    await prisma.user.create({
      data: {
        email: adminEmail,
        passwordHash,
        fullName: adminName,
        role: 'ADMIN',
      },
    });

    console.log(`✅ حساب ADMIN با موفقیت ساخته شد:`);
    console.log(`   ایمیل    : ${adminEmail}`);
    console.log(`   رمز عبور : ${adminPassword}`);
    console.log(`   نام      : ${adminName}`);
  } else {
    console.log(`ℹ️  حساب ADMIN قبلاً وجود دارد. کاری انجام نشد.`);
  }

  // ====================== ۲. حساب COMPANY (صاحب سیستم) ======================
  const companyEmail = process.env.COMPANY_EMAIL ?? 'company@drone-license.local';
  const companyPassword = process.env.COMPANY_PASSWORD ?? 'Company123!';

  const existingCompany = await prisma.user.findUnique({ where: { email: companyEmail } });
  if (!existingCompany) {
    const passwordHash = await bcrypt.hash(companyPassword, 10);

    const company = await prisma.company.create({
      data: {
        name: 'شرکت نمونه صادرکننده مجوز',
        registrationNumber: '123456789',
        nationalId: '0101010101',
        phone: '09123456789',
        email: companyEmail,
        address: 'تهران، خیابان نمونه، پلاک ۱۲۳',
        description: 'شرکت صادرکننده مجوزهای پرواز پهپادهای حرفه‌ای',
        status: 'ACTIVE',
        statusReason: null,
      },
    });

    await prisma.user.create({
      data: {
        email: companyEmail,
        passwordHash,
        fullName: 'مدیر شرکت نمونه',
        role: 'COMPANY',
        companyId: company.id,
      },
    });

    console.log(`✅ حساب COMPANY با موفقیت ساخته شد:`);
    console.log(`   ایمیل    : ${companyEmail}`);
    console.log(`   رمز عبور : ${companyPassword}`);
    console.log(`   نام شرکت : شرکت نمونه صادرکننده مجوز`);
  } else {
    console.log(`ℹ️  حساب COMPANY قبلاً وجود دارد. کاری انجام نشد.`);
  }

  console.log('\n🎉 Seed با موفقیت انجام شد!');
  console.log('تمامی کاربران و شرکت‌ها آماده تست هستند.');
}

main()
  .catch((err) => {
    console.error('❌ خطا در Seed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
