import { IsString, IsNotEmpty, IsOptional, IsArray } from "class-validator"

export class CreateNotificationDto {
  @IsOptional()
  @IsString()
  userId?: string // If not provided, send to all users

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  userIds?: string[] // For bulk notifications

  @IsString()
  @IsNotEmpty()
  title: string

  @IsString()
  @IsNotEmpty()
  body: string
}
