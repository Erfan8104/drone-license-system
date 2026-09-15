/*
  Warnings:

  - A unique constraint covering the columns `[bodySerialNumber]` on the table `drones` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[controllerSerialNumber]` on the table `drones` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `bodySerialNumber` to the `drones` table without a default value. This is not possible if the table is not empty.
  - Added the required column `controllerSerialNumber` to the `drones` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "FriendImageType" AS ENUM ('NATIONAL_ID_CARD', 'LICENSE');

-- CreateEnum
CREATE TYPE "RelationType" AS ENUM ('FRIEND', 'BUSINESS_PARTNER', 'FAMILY_MEMBER', 'OTHER');

-- AlterTable
ALTER TABLE "drones" ADD COLUMN     "bodySerialNumber" TEXT NOT NULL,
ADD COLUMN     "controllerSerialNumber" TEXT NOT NULL,
ALTER COLUMN "weightKg" DROP NOT NULL,
ALTER COLUMN "maxAltitudeM" DROP NOT NULL;

-- CreateTable
CREATE TABLE "friends" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "nationalId" TEXT NOT NULL,
    "birthDate" TIMESTAMP(3) NOT NULL,
    "phone" TEXT NOT NULL,
    "address" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "friends_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "friend_images" (
    "id" TEXT NOT NULL,
    "friendId" TEXT NOT NULL,
    "type" "FriendImageType" NOT NULL,
    "url" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "friend_images_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "application_team_members" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "friendId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "application_team_members_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "drone_friends" (
    "id" TEXT NOT NULL,
    "applicantId" TEXT NOT NULL,
    "friendId" TEXT NOT NULL,
    "relation" "RelationType" NOT NULL DEFAULT 'FRIEND',
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "drone_friends_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "friends_ownerId_idx" ON "friends"("ownerId");

-- CreateIndex
CREATE UNIQUE INDEX "friends_ownerId_nationalId_key" ON "friends"("ownerId", "nationalId");

-- CreateIndex
CREATE INDEX "friend_images_friendId_idx" ON "friend_images"("friendId");

-- CreateIndex
CREATE INDEX "friend_images_friendId_type_idx" ON "friend_images"("friendId", "type");

-- CreateIndex
CREATE INDEX "application_team_members_applicationId_idx" ON "application_team_members"("applicationId");

-- CreateIndex
CREATE INDEX "application_team_members_friendId_idx" ON "application_team_members"("friendId");

-- CreateIndex
CREATE UNIQUE INDEX "application_team_members_applicationId_friendId_key" ON "application_team_members"("applicationId", "friendId");

-- CreateIndex
CREATE INDEX "drone_friends_applicantId_idx" ON "drone_friends"("applicantId");

-- CreateIndex
CREATE INDEX "drone_friends_friendId_idx" ON "drone_friends"("friendId");

-- CreateIndex
CREATE UNIQUE INDEX "drone_friends_applicantId_friendId_key" ON "drone_friends"("applicantId", "friendId");

-- CreateIndex
CREATE UNIQUE INDEX "drones_bodySerialNumber_key" ON "drones"("bodySerialNumber");

-- CreateIndex
CREATE UNIQUE INDEX "drones_controllerSerialNumber_key" ON "drones"("controllerSerialNumber");

-- AddForeignKey
ALTER TABLE "friends" ADD CONSTRAINT "friends_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "friend_images" ADD CONSTRAINT "friend_images_friendId_fkey" FOREIGN KEY ("friendId") REFERENCES "friends"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_team_members" ADD CONSTRAINT "application_team_members_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "license_applications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_team_members" ADD CONSTRAINT "application_team_members_friendId_fkey" FOREIGN KEY ("friendId") REFERENCES "friends"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "drone_friends" ADD CONSTRAINT "drone_friends_applicantId_fkey" FOREIGN KEY ("applicantId") REFERENCES "applicant_profiles"("userId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "drone_friends" ADD CONSTRAINT "drone_friends_friendId_fkey" FOREIGN KEY ("friendId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
