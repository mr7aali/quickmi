import { IsString, IsNotEmpty, IsOptional, IsArray } from "class-validator"

export class SubmitVerificationDto {
  @IsString()
  @IsNotEmpty()
  verificationType: string // 'ID_CARD' | 'DRIVER_LICENSE' | 'VEHICLE_DOCUMENTS' | 'SOCIAL_MEDIA' | 'ADDRESS'

  @IsString()
  @IsNotEmpty()
  documentUrl: string

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  socialMediaHandles?: string[] // For human errand verification
}
