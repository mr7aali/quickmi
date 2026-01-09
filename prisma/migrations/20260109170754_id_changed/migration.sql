/*
  Warnings:

  - The primary key for the `DrivingLicense` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `id` on the `DrivingLicense` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "DrivingLicense" DROP CONSTRAINT "DrivingLicense_pkey",
DROP COLUMN "id",
ADD CONSTRAINT "DrivingLicense_pkey" PRIMARY KEY ("userId");
