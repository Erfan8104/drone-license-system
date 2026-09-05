-- Phase 6: این migration، جمع تمام تغییرات Schema تا پایان Phase 5.5 را (که تا پیش از این
-- Phase به‌صورت فایل migration واقعی در ریپازیتوری وجود نداشت) به‌صورت یک migration رسمی
-- و قابل بازسازی از صفر ثبت می‌کند. اجرای این فایل روی یک دیتابیس PostgreSQL/PostGIS خالی،
-- دقیقاً همان Schema فعلی پروژه (تا پایان Phase 5.5) را می‌سازد.

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('APPLICANT', 'EXPERT', 'ADMIN', 'COMPANY');

-- CreateEnum
CREATE TYPE "DroneVerificationStatus" AS ENUM ('PENDING', 'VERIFIED', 'REJECTED');

-- CreateEnum
CREATE TYPE "ActivityType" AS ENUM ('AERIAL_PHOTOGRAPHY', 'AGRICULTURE', 'SURVEYING', 'INSPECTION', 'FILMING', 'RECREATIONAL', 'OTHER');

-- CreateEnum
CREATE TYPE "ApplicationStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'DISPATCHED', 'NO_COMPANY_FOUND', 'APPROVED', 'REJECTED', 'NEEDS_CORRECTION');

-- CreateEnum
CREATE TYPE "CompanyStatus" AS ENUM ('PENDING', 'ACTIVE', 'SUSPENDED', 'REJECTED');

-- CreateEnum
CREATE TYPE "ServiceAreaStatus" AS ENUM ('ACTIVE', 'INACTIVE');

-- CreateEnum
CREATE TYPE "DispatchStatus" AS ENUM ('PENDING', 'VIEWED', 'APPROVED', 'REJECTED', 'CLOSED');

-- CreateTable
CREATE TABLE "companies" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "registrationNumber" TEXT NOT NULL,
    "nationalId" TEXT NOT NULL,
    "phone" TEXT,
    "email" TEXT,
    "address" TEXT,
    "description" TEXT,
    "status" "CompanyStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "companies_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "companies_registrationNumber_key" ON "companies"("registrationNumber");

-- CreateIndex
CREATE UNIQUE INDEX "companies_nationalId_key" ON "companies"("nationalId");

-- CreateIndex
CREATE INDEX "companies_status_idx" ON "companies"("status");

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "phone" TEXT,
    "role" "UserRole" NOT NULL DEFAULT 'APPLICANT',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "companyId" TEXT,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_role_idx" ON "users"("role");

-- CreateIndex
CREATE INDEX "users_companyId_idx" ON "users"("companyId");

-- CreateTable
CREATE TABLE "applicant_profiles" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "nationalId" TEXT,
    "address" TEXT,
    "city" TEXT,
    "postalCode" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "applicant_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "applicant_profiles_userId_key" ON "applicant_profiles"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "applicant_profiles_nationalId_key" ON "applicant_profiles"("nationalId");

-- CreateTable
CREATE TABLE "drones" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "serialNumber" TEXT NOT NULL,
    "manufacturer" TEXT NOT NULL,
    "weightKg" DOUBLE PRECISION NOT NULL,
    "maxAltitudeM" INTEGER NOT NULL,
    "verificationStatus" "DroneVerificationStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "drones_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "drones_serialNumber_key" ON "drones"("serialNumber");

-- CreateIndex
CREATE INDEX "drones_ownerId_idx" ON "drones"("ownerId");

-- CreateTable
CREATE TABLE "license_applications" (
    "id" TEXT NOT NULL,
    "applicantId" TEXT NOT NULL,
    "droneId" TEXT,
    "activityType" "ActivityType",
    "status" "ApplicationStatus" NOT NULL DEFAULT 'DRAFT',
    "description" TEXT,
    "flightDate" TIMESTAMP(3),
    "flightTimeFrom" TEXT,
    "flightTimeTo" TEXT,
    "maxAltitudeM" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "submittedAt" TIMESTAMP(3),
    "approvedCompanyId" TEXT,

    CONSTRAINT "license_applications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "license_applications_applicantId_idx" ON "license_applications"("applicantId");

-- CreateIndex
CREATE INDEX "license_applications_status_idx" ON "license_applications"("status");

-- CreateIndex
CREATE INDEX "license_applications_approvedCompanyId_idx" ON "license_applications"("approvedCompanyId");

-- CreateTable
CREATE TABLE "flight_areas" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "geometry" JSONB NOT NULL,
    "centerLat" DOUBLE PRECISION NOT NULL,
    "centerLng" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "flight_areas_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "flight_areas_applicationId_key" ON "flight_areas"("applicationId");

-- CreateTable
CREATE TABLE "company_service_areas" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "geometry" JSONB NOT NULL,
    "centerLat" DOUBLE PRECISION NOT NULL,
    "centerLng" DOUBLE PRECISION NOT NULL,
    "status" "ServiceAreaStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "company_service_areas_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "company_service_areas_companyId_idx" ON "company_service_areas"("companyId");

-- CreateIndex
CREATE INDEX "company_service_areas_status_idx" ON "company_service_areas"("status");

-- CreateTable
CREATE TABLE "application_dispatches" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "status" "DispatchStatus" NOT NULL DEFAULT 'PENDING',
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "viewedAt" TIMESTAMP(3),
    "reviewedAt" TIMESTAMP(3),
    "reviewNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "application_dispatches_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "application_dispatches_applicationId_companyId_key" ON "application_dispatches"("applicationId", "companyId");

-- CreateIndex
CREATE INDEX "application_dispatches_applicationId_idx" ON "application_dispatches"("applicationId");

-- CreateIndex
CREATE INDEX "application_dispatches_companyId_idx" ON "application_dispatches"("companyId");

-- CreateIndex
CREATE INDEX "application_dispatches_status_idx" ON "application_dispatches"("status");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "applicant_profiles" ADD CONSTRAINT "applicant_profiles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "drones" ADD CONSTRAINT "drones_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "license_applications" ADD CONSTRAINT "license_applications_applicantId_fkey" FOREIGN KEY ("applicantId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "license_applications" ADD CONSTRAINT "license_applications_droneId_fkey" FOREIGN KEY ("droneId") REFERENCES "drones"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "license_applications" ADD CONSTRAINT "license_applications_approvedCompanyId_fkey" FOREIGN KEY ("approvedCompanyId") REFERENCES "companies"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flight_areas" ADD CONSTRAINT "flight_areas_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "license_applications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company_service_areas" ADD CONSTRAINT "company_service_areas_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_dispatches" ADD CONSTRAINT "application_dispatches_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "license_applications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_dispatches" ADD CONSTRAINT "application_dispatches_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
