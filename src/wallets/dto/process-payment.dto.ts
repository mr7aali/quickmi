import { IsString, IsNotEmpty, IsNumber } from "class-validator"

export class ProcessPaymentDto {
  @IsString()
  @IsNotEmpty()
  orderId: string

  @IsString()
  @IsNotEmpty()
  paymentMethod: string // 'CASH' | 'CARD' | 'WALLET'

  @IsNumber()
  @IsNotEmpty()
  amount: number

  @IsString()
  reference?: string
}
