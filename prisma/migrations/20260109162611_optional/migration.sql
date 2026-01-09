-- AlterTable
ALTER TABLE "DrivingLicense" ALTER COLUMN "pictureFrontPid" DROP NOT NULL,
ALTER COLUMN "pictureBackPid" DROP NOT NULL;

-- AlterTable
ALTER TABLE "VehicleInformation" ALTER COLUMN "regNumImagePid" DROP NOT NULL,
ALTER COLUMN "VehicleNumPlateImagePid" DROP NOT NULL;
