import { PrismaClient, UserRole, CompanyStatus } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const SALT_ROUNDS = 10;

async function main() {
  console.log('🌱 Starting database seed...');

  // --------------------------------------------------
  // Passwords
  // --------------------------------------------------

  const adminPassword = 'Admin123!';
  const companyPassword = 'Company123!';

  const adminPasswordHash = await bcrypt.hash(adminPassword, SALT_ROUNDS);

  const companyPasswordHash = await bcrypt.hash(companyPassword, SALT_ROUNDS);

  // --------------------------------------------------
  // 1. ADMIN USER
  // --------------------------------------------------

  const admin = await prisma.user.upsert({
    where: {
      email: 'admin@drone-license.local',
    },
    update: {
      passwordHash: adminPasswordHash,
      fullName: 'System Administrator',
      phone: '09120000001',
      role: UserRole.ADMIN,
      isActive: true,
    },
    create: {
      email: 'admin@drone-license.local',
      passwordHash: adminPasswordHash,
      fullName: 'System Administrator',
      phone: '09120000001',
      role: UserRole.ADMIN,
      isActive: true,
    },
  });

  console.log(`✅ Admin created: ${admin.email}`);

  // --------------------------------------------------
  // 2. COMPANY
  // --------------------------------------------------

  const company = await prisma.company.upsert({
    where: {
      registrationNumber: 'DRONE-0001',
    },
    update: {
      name: 'Demo Drone Company',
      nationalId: '14000000001',
      phone: '02100000000',
      email: 'company@drone-license.local',
      address: 'Tehran, Iran',
      description: 'Demo company for development and testing',
      status: CompanyStatus.ACTIVE,
      statusReason: null,
    },
    create: {
      name: 'Demo Drone Company',
      registrationNumber: 'DRONE-0001',
      nationalId: '14000000001',
      phone: '02100000000',
      email: 'company@drone-license.local',
      address: 'Tehran, Iran',
      description: 'Demo company for development and testing',
      status: CompanyStatus.ACTIVE,
    },
  });

  console.log(`✅ Company created: ${company.name}`);

  // --------------------------------------------------
  // 3. COMPANY USER / MANAGER
  // --------------------------------------------------

  const companyUser = await prisma.user.upsert({
    where: {
      email: 'manager@drone-license.local',
    },
    update: {
      passwordHash: companyPasswordHash,
      fullName: 'Company Manager',
      phone: '09120000002',
      role: UserRole.COMPANY,
      companyId: company.id,
      isActive: true,
    },
    create: {
      email: 'manager@drone-license.local',
      passwordHash: companyPasswordHash,
      fullName: 'Company Manager',
      phone: '09120000002',
      role: UserRole.COMPANY,
      companyId: company.id,
      isActive: true,
    },
  });

  console.log(`✅ Company user created: ${companyUser.email}`);

  // --------------------------------------------------
  // Summary
  // --------------------------------------------------

  console.log('');
  console.log('========================================');
  console.log('🎉 DATABASE SEED COMPLETED');
  console.log('========================================');
  console.log('');
  console.log('ADMIN');
  console.log('Email:    admin@drone-license.local');
  console.log('Password: Admin123!');
  console.log('');
  console.log('COMPANY MANAGER');
  console.log('Email:    manager@drone-license.local');
  console.log('Password: Company123l');
  console.log('');
  console.log('COMPANY');
  console.log('Name:     Demo Drone Company');
  console.log('Status:   ACTIVE');
  console.log('========================================');
}

main()
  .catch((error) => {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
