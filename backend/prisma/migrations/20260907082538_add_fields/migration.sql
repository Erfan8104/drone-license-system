/*
  Warnings:

  - You are about to drop the column `applicantId` on the `license_applications` table. All the data in the column will be lost.
  - You are about to drop the column `submittedAt` on the `license_applications` table. All the data in the column will be lost.
  - You are about to alter the column `description` on the `license_applications` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(2000)`.
  - Added the required column `userId` to the `license_applications` table without a default value. This is not possible if the table is not empty.
  - Made the column `droneId` on table `license_applications` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "license_applications" DROP CONSTRAINT "license_applications_applicantId_fkey";

-- DropForeignKey
ALTER TABLE "license_applications" DROP CONSTRAINT "license_applications_droneId_fkey";

-- DropIndex
DROP INDEX "license_applications_applicantId_idx";

-- DropIndex
DROP INDEX "license_applications_approvedCompanyId_idx";

-- AlterTable
ALTER TABLE "license_applications" DROP COLUMN "applicantId",
DROP COLUMN "submittedAt",
ADD COLUMN     "applicantAddress" TEXT,
ADD COLUMN     "applicantCity" TEXT,
ADD COLUMN     "applicantPostalCode" TEXT,
ADD COLUMN     "userId" TEXT NOT NULL,
ALTER COLUMN "droneId" SET NOT NULL,
ALTER COLUMN "description" SET DATA TYPE VARCHAR(2000),
ALTER COLUMN "flightDate" SET DATA TYPE TEXT,
ALTER COLUMN "maxAltitudeM" SET DEFAULT 120;

-- CreateIndex
CREATE INDEX "license_applications_userId_idx" ON "license_applications"("userId");

-- CreateIndex
CREATE INDEX "license_applications_droneId_idx" ON "license_applications"("droneId");

-- AddForeignKey
ALTER TABLE "license_applications" ADD CONSTRAINT "license_applications_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "license_applications" ADD CONSTRAINT "license_applications_droneId_fkey" FOREIGN KEY ("droneId") REFERENCES "drones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
