import { IsOptional, IsBoolean, IsString } from "class-validator"

export class UpdateMerchantProfileDto {
  @IsOptional()
  @IsBoolean()
  approved?: boolean

  @IsOptional()
  @IsString()
  businessName?: string
}
