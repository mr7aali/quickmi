/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import { Body, Controller, Post } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  //   @Get()
  //   findAll() {
  //     return this.usersService.findAll();
  //   }

  @Post()
  create(@Body() data: CreateUserDto) {
    return this.usersService.create(data);
  }
}
