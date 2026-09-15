import {
  ActivityType,
  ApplicationStatus,
  CompanyStatus,
  DispatchStatus,
  DroneType,
  DroneVerificationStatus,
  Prisma,
  PrismaClient,
  ServiceAreaStatus,
  UserRole,
} from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();
const SALT_ROUNDS = 10;

const accounts = {
  admin: { email: 'admin@drone-license.local', password: 'Admin123!' },
  company: { email: 'manager@drone-license.local', password: 'Company123!' },
  applicant: { email: 'applicant@drone-license.local', password: 'Applicant123!' },
} as const;

const flightGeometry = {
  type: 'Polygon',
  coordinates: [
    [
      [51.34, 35.7],
      [51.42, 35.7],
      [51.42, 35.76],
      [51.34, 35.76],
      [51.34, 35.7],
    ],
  ],
} satisfies Prisma.InputJsonValue;

const serviceGeometry = {
  type: 'Polygon',
  coordinates: [
    [
      [51.25, 35.6],
      [51.55, 35.6],
      [51.55, 35.85],
      [51.25, 35.85],
      [51.25, 35.6],
    ],
  ],
} satisfies Prisma.InputJsonValue;

async function main() {
  console.log('🌱 Starting database seed...');

  const [adminHash, companyHash, applicantHash] = await Promise.all([
    bcrypt.hash(accounts.admin.password, SALT_ROUNDS),
    bcrypt.hash(accounts.company.password, SALT_ROUNDS),
    bcrypt.hash(accounts.applicant.password, SALT_ROUNDS),
  ]);

  const admin = await prisma.user.upsert({
    where: { email: accounts.admin.email },
    update: {
      passwordHash: adminHash,
      fullName: 'System Administrator',
      phone: '09120000001',
      role: UserRole.ADMIN,
      companyId: null,
      isActive: true,
    },
    create: {
      id: '00000000-0000-4000-8000-000000000001',
      email: accounts.admin.email,
      passwordHash: adminHash,
      fullName: 'System Administrator',
      phone: '09120000001',
      role: UserRole.ADMIN,
    },
  });

  const company = await prisma.company.upsert({
    where: { registrationNumber: 'DRONE-0001' },
    update: {
      name: 'آسمان‌گستر پارس',
      nationalId: '14000000001',
      phone: '02100000000',
      email: 'company@drone-license.local',
      address: 'تهران، خیابان ولیعصر',
      description: 'شرکت نمونه فعال برای تست پنل شرکت',
      status: CompanyStatus.ACTIVE,
      statusReason: null,
    },
    create: {
      id: '00000000-0000-4000-8000-000000000101',
      name: 'آسمان‌گستر پارس',
      registrationNumber: 'DRONE-0001',
      nationalId: '14000000001',
      phone: '02100000000',
      email: 'company@drone-license.local',
      address: 'تهران، خیابان ولیعصر',
      description: 'شرکت نمونه فعال برای تست پنل شرکت',
      status: CompanyStatus.ACTIVE,
    },
  });

  const pendingCompany = await prisma.company.upsert({
    where: { registrationNumber: 'DRONE-0002' },
    update: {
      name: 'پژوهش‌پرواز نوین',
      nationalId: '14000000002',
      phone: '02100000001',
      email: 'pending-company@drone-license.local',
      address: 'تهران، پردیس فناوری',
      description: 'شرکت نمونه در انتظار تأیید',
      status: CompanyStatus.PENDING,
      statusReason: null,
    },
    create: {
      id: '00000000-0000-4000-8000-000000000102',
      name: 'پژوهش‌پرواز نوین',
      registrationNumber: 'DRONE-0002',
      nationalId: '14000000002',
      phone: '02100000001',
      email: 'pending-company@drone-license.local',
      address: 'تهران، پردیس فناوری',
      description: 'شرکت نمونه در انتظار تأیید',
      status: CompanyStatus.PENDING,
    },
  });

  const companyUser = await prisma.user.upsert({
    where: { email: accounts.company.email },
    update: {
      passwordHash: companyHash,
      fullName: 'مدیر شرکت آسمان‌گستر',
      phone: '09120000002',
      role: UserRole.COMPANY,
      companyId: company.id,
      isActive: true,
    },
    create: {
      id: '00000000-0000-4000-8000-000000000002',
      email: accounts.company.email,
      passwordHash: companyHash,
      fullName: 'مدیر شرکت آسمان‌گستر',
      phone: '09120000002',
      role: UserRole.COMPANY,
      companyId: company.id,
    },
  });

  const applicant = await prisma.user.upsert({
    where: { email: accounts.applicant.email },
    update: {
      passwordHash: applicantHash,
      fullName: 'علی رضایی',
      phone: '09120000003',
      role: UserRole.APPLICANT,
      companyId: null,
      isActive: true,
    },
    create: {
      id: '00000000-0000-4000-8000-000000000003',
      email: accounts.applicant.email,
      passwordHash: applicantHash,
      fullName: 'علی رضایی',
      phone: '09120000003',
      role: UserRole.APPLICANT,
    },
  });

  await prisma.user.upsert({
    where: { email: 'expert@drone-license.local' },
    update: {
      passwordHash: applicantHash,
      fullName: 'کارشناس سامانه',
      phone: '09120000004',
      role: UserRole.EXPERT,
      companyId: null,
      isActive: true,
    },
    create: {
      id: '00000000-0000-4000-8000-000000000004',
      email: 'expert@drone-license.local',
      passwordHash: applicantHash,
      fullName: 'کارشناس سامانه',
      phone: '09120000004',
      role: UserRole.EXPERT,
    },
  });

  await prisma.user.upsert({
    where: { email: 'pending-manager@drone-license.local' },
    update: {
      passwordHash: companyHash,
      fullName: 'مدیر شرکت در انتظار تأیید',
      phone: '09120000005',
      role: UserRole.COMPANY,
      companyId: pendingCompany.id,
      isActive: true,
    },
    create: {
      id: '00000000-0000-4000-8000-000000000005',
      email: 'pending-manager@drone-license.local',
      passwordHash: companyHash,
      fullName: 'مدیر شرکت در انتظار تأیید',
      phone: '09120000005',
      role: UserRole.COMPANY,
      companyId: pendingCompany.id,
    },
  });

  await prisma.applicantProfile.upsert({
    where: { userId: applicant.id },
    update: {
      nationalId: '0012345678',
      address: 'تهران، منطقه ۲',
      city: 'تهران',
      postalCode: '1456789012',
    },
    create: {
      userId: applicant.id,
      nationalId: '0012345678',
      address: 'تهران، منطقه ۲',
      city: 'تهران',
      postalCode: '1456789012',
    },
  });

  const friend = await prisma.friend.upsert({
    where: { ownerId_nationalId: { ownerId: applicant.id, nationalId: '0012345679' } },
    update: {
      firstName: 'مریم',
      lastName: 'کاظمی',
      birthDate: new Date('1994-05-15'),
      phone: '09120000006',
      address: 'تهران، منطقه ۳',
    },
    create: {
      id: '00000000-0000-4000-8000-000000000301',
      ownerId: applicant.id,
      firstName: 'مریم',
      lastName: 'کاظمی',
      nationalId: '0012345679',
      birthDate: new Date('1994-05-15'),
      phone: '09120000006',
      address: 'تهران، منطقه ۳',
    },
  });

  for (const area of [
    {
      id: '00000000-0000-4000-8000-000000000201',
      name: 'تهران و حومه',
      lat: 35.73,
      lng: 51.42,
      status: ServiceAreaStatus.ACTIVE,
    },
    {
      id: '00000000-0000-4000-8000-000000000202',
      name: 'منطقه آزمایشی غیرفعال',
      lat: 35.8,
      lng: 51.1,
      status: ServiceAreaStatus.INACTIVE,
    },
  ]) {
    await prisma.companyServiceArea.upsert({
      where: { id: area.id },
      update: {
        name: area.name,
        geometry: serviceGeometry,
        centerLat: area.lat,
        centerLng: area.lng,
        status: area.status,
      },
      create: {
        id: area.id,
        companyId: company.id,
        name: area.name,
        geometry: serviceGeometry,
        centerLat: area.lat,
        centerLng: area.lng,
        status: area.status,
      },
    });
  }

  const drones = [
    {
      id: '00000000-0000-4000-8000-000000000401',
      serial: 'SN-DEMO-001',
      body: 'BODY-DEMO-001',
      controller: 'CTRL-DEMO-001',
      model: 'Matrice 350 RTK',
      type: DroneType.QUADCOPTER_COMMERCIAL,
      status: DroneVerificationStatus.VERIFIED,
      manufacturer: 'DJI',
      weight: 6.3,
      range: 15,
    },
    {
      id: '00000000-0000-4000-8000-000000000402',
      serial: 'SN-DEMO-002',
      body: 'BODY-DEMO-002',
      controller: 'CTRL-DEMO-002',
      model: 'Mini 4 Pro',
      type: DroneType.QUADCOPTER_RECREATIONAL,
      status: DroneVerificationStatus.PENDING,
      manufacturer: 'DJI',
      weight: 0.8,
      range: 10,
    },
    {
      id: '00000000-0000-4000-8000-000000000403',
      serial: 'SN-DEMO-003',
      body: 'BODY-DEMO-003',
      controller: 'CTRL-DEMO-003',
      model: 'Surveyor X1',
      type: DroneType.FIXED_WING,
      status: DroneVerificationStatus.REJECTED,
      manufacturer: 'Autel',
      weight: 4.1,
      range: 12,
    },
  ];

  for (const drone of drones) {
    await prisma.drone.upsert({
      where: { serialNumber: drone.serial },
      update: {
        ownerId: applicant.id,
        droneType: drone.type,
        model: drone.model,
        bodySerialNumber: drone.body,
        controllerSerialNumber: drone.controller,
        registrationNumber: `IR-${drone.serial.slice(-3)}`,
        manufacturer: drone.manufacturer,
        weightKg: drone.weight,
        maxAltitudeM: 120,
        rangeKm: drone.range,
        verificationStatus: drone.status,
      },
      create: {
        id: drone.id,
        ownerId: applicant.id,
        droneType: drone.type,
        model: drone.model,
        serialNumber: drone.serial,
        bodySerialNumber: drone.body,
        controllerSerialNumber: drone.controller,
        registrationNumber: `IR-${drone.serial.slice(-3)}`,
        manufacturer: drone.manufacturer,
        weightKg: drone.weight,
        maxAltitudeM: 120,
        rangeKm: drone.range,
        verificationStatus: drone.status,
      },
    });
  }

  const verifiedDrone = await prisma.drone.findUniqueOrThrow({
    where: { serialNumber: 'SN-DEMO-001' },
  });
  const applicationData = [
    {
      id: '00000000-0000-4000-8000-000000000501',
      status: ApplicationStatus.APPROVED,
      activityType: ActivityType.AERIAL_PHOTOGRAPHY,
      description: 'تصویربرداری هوایی از پروژه عمرانی',
      date: '1405/07/15',
    },
    {
      id: '00000000-0000-4000-8000-000000000502',
      status: ApplicationStatus.DISPATCHED,
      activityType: ActivityType.SURVEYING,
      description: 'نقشه‌برداری و برداشت هوایی زمین',
      date: '1405/07/20',
    },
    {
      id: '00000000-0000-4000-8000-000000000503',
      status: ApplicationStatus.DRAFT,
      activityType: ActivityType.INSPECTION,
      description: 'پیش‌نویس برای تست ادامه تکمیل فرم',
      date: null,
    },
    {
      id: '00000000-0000-4000-8000-000000000504',
      status: ApplicationStatus.NEEDS_CORRECTION,
      activityType: ActivityType.FILMING,
      description: 'درخواست نیازمند اصلاح اطلاعات پرواز',
      date: '1405/07/25',
    },
    {
      id: '00000000-0000-4000-8000-000000000505',
      status: ApplicationStatus.NO_COMPANY_FOUND,
      activityType: ActivityType.AGRICULTURE,
      description: 'درخواست بدون شرکت واجد شرایط',
      date: '1405/06/10',
    },
  ];

  for (const item of applicationData) {
    await prisma.licenseApplication.upsert({
      where: { id: item.id },
      update: {
        userId: applicant.id,
        droneId: verifiedDrone.id,
        status: item.status,
        activityType: item.activityType,
        flightDate: item.date,
        flightTimeFrom: item.date ? '09:00' : null,
        flightTimeTo: item.date ? '11:00' : null,
        maxAltitudeM: 120,
        description: item.description,
        applicantCity: 'تهران',
        applicantPostalCode: '1456789012',
        applicantAddress: 'تهران، منطقه ۲',
        approvedCompanyId: item.status === ApplicationStatus.APPROVED ? company.id : null,
      },
      create: {
        id: item.id,
        userId: applicant.id,
        droneId: verifiedDrone.id,
        status: item.status,
        activityType: item.activityType,
        flightDate: item.date,
        flightTimeFrom: item.date ? '09:00' : null,
        flightTimeTo: item.date ? '11:00' : null,
        maxAltitudeM: 120,
        description: item.description,
        applicantCity: 'تهران',
        applicantPostalCode: '1456789012',
        applicantAddress: 'تهران، منطقه ۲',
        approvedCompanyId: item.status === ApplicationStatus.APPROVED ? company.id : null,
      },
    });
  }

  const approvedId = '00000000-0000-4000-8000-000000000501';
  const pendingId = '00000000-0000-4000-8000-000000000502';
  const noCompanyId = '00000000-0000-4000-8000-000000000505';

  for (const applicationId of [approvedId, pendingId]) {
    await prisma.flightArea.upsert({
      where: { applicationId },
      update: { geometry: flightGeometry, centerLat: 35.73, centerLng: 51.4 },
      create: { applicationId, geometry: flightGeometry, centerLat: 35.73, centerLng: 51.4 },
    });
  }

  await prisma.applicationTeamMember.upsert({
    where: { applicationId_friendId: { applicationId: approvedId, friendId: friend.id } },
    update: {},
    create: { applicationId: approvedId, friendId: friend.id },
  });

  const dispatches = [
    { applicationId: approvedId, status: DispatchStatus.APPROVED, note: 'درخواست تأیید شد.' },
    { applicationId: pendingId, status: DispatchStatus.PENDING, note: null },
    { applicationId: noCompanyId, status: DispatchStatus.REJECTED, note: 'خارج از محدوده خدمات' },
  ];
  for (const dispatch of dispatches) {
    await prisma.applicationDispatch.upsert({
      where: {
        applicationId_companyId: { applicationId: dispatch.applicationId, companyId: company.id },
      },
      update: {
        status: dispatch.status,
        reviewedAt:
          dispatch.status === DispatchStatus.PENDING ? null : new Date('2026-09-10T10:30:00.000Z'),
        reviewNote: dispatch.note,
      },
      create: {
        applicationId: dispatch.applicationId,
        companyId: company.id,
        status: dispatch.status,
        reviewedAt:
          dispatch.status === DispatchStatus.PENDING
            ? undefined
            : new Date('2026-09-10T10:30:00.000Z'),
        reviewNote: dispatch.note ?? undefined,
      },
    });
  }

  await prisma.notification.upsert({
    where: { id: '00000000-0000-4000-8000-000000000601' },
    update: {
      userId: applicant.id,
      type: 'APPLICATION_STATUS_CHANGED',
      title: 'درخواست شما تأیید شد',
      message: 'درخواست تصویربرداری هوایی شما تأیید شد.',
      isRead: false,
      relatedApplicationId: approvedId,
    },
    create: {
      id: '00000000-0000-4000-8000-000000000601',
      userId: applicant.id,
      type: 'APPLICATION_STATUS_CHANGED',
      title: 'درخواست شما تأیید شد',
      message: 'درخواست تصویربرداری هوایی شما تأیید شد.',
      relatedApplicationId: approvedId,
    },
  });

  await prisma.notification.upsert({
    where: { id: '00000000-0000-4000-8000-000000000602' },
    update: {
      userId: companyUser.id,
      type: 'SYSTEM',
      title: 'درخواست جدید برای بررسی',
      message: 'یک درخواست جدید در محدوده خدمات شرکت شما قرار گرفته است.',
      isRead: false,
      relatedApplicationId: pendingId,
    },
    create: {
      id: '00000000-0000-4000-8000-000000000602',
      userId: companyUser.id,
      type: 'SYSTEM',
      title: 'درخواست جدید برای بررسی',
      message: 'یک درخواست جدید در محدوده خدمات شرکت شما قرار گرفته است.',
      relatedApplicationId: pendingId,
    },
  });

  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-4000-8000-000000000701' },
    update: {
      actorUserId: admin.id,
      action: 'COMPANY_APPROVED',
      entityType: 'Company',
      entityId: company.id,
      metadata: { source: 'seed' },
    },
    create: {
      id: '00000000-0000-4000-8000-000000000701',
      actorUserId: admin.id,
      action: 'COMPANY_APPROVED',
      entityType: 'Company',
      entityId: company.id,
      metadata: { source: 'seed' },
    },
  });
  await prisma.auditLog.upsert({
    where: { id: '00000000-0000-4000-8000-000000000702' },
    update: {
      actorUserId: companyUser.id,
      action: 'APPLICATION_VIEWED',
      entityType: 'LicenseApplication',
      entityId: approvedId,
      metadata: { source: 'seed', companyId: company.id },
    },
    create: {
      id: '00000000-0000-4000-8000-000000000702',
      actorUserId: companyUser.id,
      action: 'APPLICATION_VIEWED',
      entityType: 'LicenseApplication',
      entityId: approvedId,
      metadata: { source: 'seed', companyId: company.id },
    },
  });

  console.log('✅ Database seed completed.');
  console.log('');
  console.log('ADMIN:     ', accounts.admin.email, '/', accounts.admin.password);
  console.log('COMPANY:   ', accounts.company.email, '/', accounts.company.password);
  console.log('APPLICANT: ', accounts.applicant.email, '/', accounts.applicant.password);
  console.log('EXPERT:     expert@drone-license.local / Applicant123!');
  console.log('PENDING CO: pending-manager@drone-license.local / Company123!');
  console.log('');
  console.log(
    'Fixture includes active/pending companies, verified/pending/rejected drones, five application states, company dispatches, service areas, notifications and audit logs.',
  );
}

main()
  .catch((error) => {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
