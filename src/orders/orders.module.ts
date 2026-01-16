// import { Module } from "@nestjs/common"
// import { OrdersService } from "./orders.service"
// import { OrdersController } from "./orders.controller"
// import { PrismaModule } from "../prisma/prisma.module"

import { Module } from '@nestjs/common';
import { PrismaModule } from 'src/prisma/prisma.module';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { CallModule } from 'src/call/call.module';

@Module({
  imports: [PrismaModule, CallModule],
  controllers: [OrdersController],
  providers: [OrdersService],
  exports: [OrdersService],
})
export class OrdersModule {}
