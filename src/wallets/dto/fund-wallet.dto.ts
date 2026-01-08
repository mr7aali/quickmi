import { IsNumber, IsNotEmpty, IsString } from "class-validator"

export class FundWalletDto {
  @IsNumber()
  @IsNotEmpty()
  amount: number

  @IsString()
  @IsNotEmpty()
  reference: string // Transaction reference from payment gateway
}
