/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  NotFoundException,
  UseGuards,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
// import { CancelOrderDto } from './dto/cancel-order.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { JWTPayload } from 'src/@types/jwt';

@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  // ✅ CREATE ORDER
  @Post()
  create(@CurrentUser() user: any, @Body() createOrderDto: CreateOrderDto) {
    return this.ordersService.create(user.sub, createOrderDto);
  }

  // ✅ GET ALL ORDERS (ROLE AWARE)
  @Get()
  findAll(@CurrentUser() user: any) {
    const userPayload = user as JWTPayload;
    if (!user) {
      throw new NotFoundException('User id and role not found.');
    }
    return this.ordersService.findAll(userPayload.sub, userPayload.role);
  }

  // // ✅ GET SINGLE ORDER
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.ordersService.findOne(id);
  }

  // ✅ UPDATE ORDER
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateOrderDto: UpdateOrderDto) {
    return this.ordersService.update(id, updateOrderDto);
  }

  // ✅ ACCEPT ORDER (RIDER)
  // @Post(':id/accept')
  // acceptOrder(@Param('id') id: string, @CurrentUser() user: any) {
  //   return this.ordersService.acceptOrder(id, user.sub);
  // }

  // ✅ CANCEL ORDER
  // @Post(':id/cancel')
  // cancelOrder(
  //   @Param('id') id: string,
  //   @CurrentUser() user: any,
  //   @Body() cancelDto: CancelOrderDto,
  // ) {
  //   return this.ordersService.cancelOrder(id, user.sub, cancelDto);
  // }

  // ✅ ADD DELIVERY PROOF
  @Post(':id/proof')
  addProof(
    @Param('id') id: string,
    @Body()
    body: {
      proofType: string;
      imageUrl?: string;
      videoUrl?: string;
    },
  ) {
    return this.ordersService.addProof(
      id,
      body.proofType,
      body.imageUrl,
      body.videoUrl,
    );
  }
  // ✅ RIDER RESPONSE TO ORDER OFFER
  @Post(':id/rider-response')
  riderResponse(
    @Param('id') orderId: string,
    @CurrentUser() user,
    @Body() dto: { action: 'ACCEPT' | 'BID' | 'REJECT'; bidPrice?: number },
  ) {
    const riderId = user.sub as string;
    return this.ordersService.riderResponse({
      orderId,
      riderId,
      ...dto,
    });
  }
}
