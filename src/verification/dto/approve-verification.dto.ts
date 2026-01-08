import { IsString, IsNotEmpty } from "class-validator"

export class ApproveVerificationDto {
  @IsString()
  @IsNotEmpty()
  status: string // 'APPROVED' | 'REJECTED'
}
