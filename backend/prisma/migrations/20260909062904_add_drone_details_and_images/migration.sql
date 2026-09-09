/*
  Warnings:

  - A unique constraint covering the columns `[registrationNumber]` on the table `drones` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "DroneType" AS ENUM ('QUADCOPTER_RECREATIONAL', 'QUADCOPTER_COMMERCIAL', 'FIXED_WING', 'HELICOPTER', 'VTOL', 'OTHER');

-- CreateEnum
CREATE TYPE "DroneImageType" AS ENUM ('SERIAL_LABEL', 'PROPELLER', 'OVERALL');

-- AlterTable
ALTER TABLE "drones" ADD COLUMN     "droneType" "DroneType" NOT NULL DEFAULT 'OTHER',
ADD COLUMN     "rangeKm" DOUBLE PRECISION,
ADD COLUMN     "registrationNumber" TEXT;

-- CreateTable
CREATE TABLE "drone_images" (
    "id" TEXT NOT NULL,
    "droneId" TEXT NOT NULL,
    "type" "DroneImageType" NOT NULL,
    "url" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "drone_images_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "drone_images_droneId_idx" ON "drone_images"("droneId");

-- CreateIndex
CREATE INDEX "drone_images_droneId_type_idx" ON "drone_images"("droneId", "type");

-- CreateIndex
CREATE UNIQUE INDEX "drones_registrationNumber_key" ON "drones"("registrationNumber");

-- AddForeignKey
ALTER TABLE "drone_images" ADD CONSTRAINT "drone_images_droneId_fkey" FOREIGN KEY ("droneId") REFERENCES "drones"("id") ON DELETE CASCADE ON UPDATE CASCADE;
