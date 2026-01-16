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
  Query,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
// import { CancelOrderDto } from './dto/cancel-order.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import type { JWTPayload } from 'src/@types/jwt';
import { OrderQueryDto } from './dto/order-query.dto';
// import type { JwtPayload } from 'src/auth/interfaces/jwt-payload.interface';

@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}
  @Get('query')
  findAllByQury(
    @CurrentUser() user: JWTPayload,
    @Query() query: OrderQueryDto,
  ) {
    return this.ordersService.findAllWithQuery(user.sub, user.role, query);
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

  // ✅ CREATE ORDER
  @Post()
  create(@CurrentUser() user: any, @Body() createOrderDto: CreateOrderDto) {
    return this.ordersService.create(user.sub, createOrderDto);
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

  @Post(':id/merchant-accept/:offerId')
  merchantAccept(
    @Param('id') orderId: string,
    @Param('offerId') offerId: string,
    @CurrentUser() user: JWTPayload,
  ) {
    console.log(user);
    // Add role check: user.role === 'MERCHANT'
    return this.ordersService.merchantAccept(orderId, offerId);
  }

  @Post(':id/merchant-reject/:offerId')
  merchantReject(
    @Param('id') orderId: string,
    @Param('offerId') offerId: string,
    @CurrentUser() user: JWTPayload,
  ) {
    console.log(user);
    return this.ordersService.merchantReject(orderId, offerId);
  }

  @Post(':id/rider-confirm')
  riderConfirm(@Param('id') orderId: string, @CurrentUser() user: JWTPayload) {
    return this.ordersService.riderConfirm(orderId, user.sub);
  }
}
