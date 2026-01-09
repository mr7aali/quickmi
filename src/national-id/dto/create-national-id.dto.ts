import { IsNotEmpty, IsString } from 'class-validator';

export class CreateNationalIdDto {
  @IsNotEmpty()
  @IsString()
  idNum: string;
}
