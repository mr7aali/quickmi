import { IsString, IsNotEmpty, IsInt, Min, Max, IsOptional } from "class-validator"

export class CreateRatingDto {
  @IsString()
  @IsNotEmpty()
  orderId: string

  @IsString()
  @IsNotEmpty()
  rateeId: string // User being rated

  @IsInt()
  @Min(1)
  @Max(5)
  rating: number

  @IsOptional()
  @IsString()
  comment?: string
}
