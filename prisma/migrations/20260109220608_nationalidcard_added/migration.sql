-- AlterTable
ALTER TABLE "VehicleInformation" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateTable
CREATE TABLE "NationalId" (
    "userId" UUID NOT NULL,
    "IdNum" TEXT NOT NULL,
    "pictureFrontUrl" TEXT NOT NULL,
    "pictureFrontPid" TEXT,
    "pictureBackUrl" TEXT NOT NULL,
    "pictureBackPid" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NationalId_pkey" PRIMARY KEY ("userId")
);

-- CreateIndex
CREATE UNIQUE INDEX "NationalId_userId_key" ON "NationalId"("userId");

-- AddForeignKey
ALTER TABLE "NationalId" ADD CONSTRAINT "NationalId_userId_fkey" FOREIGN KEY ("userId") REFERENCES "RiderProfile"("userId") ON DELETE RESTRICT ON UPDATE CASCADE;
