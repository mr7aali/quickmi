import { IsString, IsNotEmpty, IsNumber, IsOptional, IsDateString } from "class-validator"

export class CreateOrderDto {
  @IsString()
  @IsNotEmpty()
  orderType: string // 'DELIVERY' | 'RIDE' | 'ERRAND'

  @IsString()
  @IsNotEmpty()
  category: string // 'PACKAGE' | 'BIKE' | 'HUMAN_ERRAND'

  @IsString()
  @IsNotEmpty()
  pickupAddress: string

  @IsString()
  @IsNotEmpty()
  dropoffAddress: string

  @IsNumber()
  @IsNotEmpty()
  pickupLat: number

  @IsNumber()
  @IsNotEmpty()
  pickupLng: number

  @IsNumber()
  @IsNotEmpty()
  dropLat: number

  @IsNumber()
  @IsNotEmpty()
  dropLng: number

  @IsOptional()
  @IsDateString()
  scheduledTime?: string
}
