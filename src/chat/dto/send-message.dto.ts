import { IsString, IsNotEmpty } from "class-validator"

export class SendMessageDto {
  @IsString()
  @IsNotEmpty()
  orderId: string

  @IsString()
  @IsNotEmpty()
  message: string
}
