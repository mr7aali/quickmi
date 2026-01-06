import { IsString, IsNotEmpty } from "class-validator"

export class CreateMerchantProfileDto {
  @IsString()
  @IsNotEmpty()
  businessName: string
}
