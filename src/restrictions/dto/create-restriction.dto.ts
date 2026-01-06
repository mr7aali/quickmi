import { IsString, IsNotEmpty, IsOptional, IsDateString } from "class-validator"

export class CreateRestrictionDto {
  @IsString()
  @IsNotEmpty()
  userId: string

  @IsString()
  @IsNotEmpty()
  reason: string

  @IsOptional()
  @IsDateString()
  restrictedUntil?: string
}
