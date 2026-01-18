/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Headers,
  UseGuards,
} from '@nestjs/common';
import { PaystackService } from './paystack.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
@UseGuards(JwtAuthGuard)
@Controller('payment')
export class PaystackController {
  constructor(private paystackService: PaystackService) {}

  @Post('wallet/topup')
  async topupWallet(
    @Body() body: { amount: number; email: string; orderId: string },
    @CurrentUser() user,
  ) {
    const userId = user.sub as string;

    return this.paystackService.initializeWalletTopup({
      amount: body.amount,
      email: body.email,
      userId: userId,
      orderId: body.orderId,
    });
  }

  @Post('order/initialize')
  async initializeOrderPayment(
    @CurrentUser() user,
    @Body() body: { orderId: string; amount: number; email: string },
  ) {
    const userId = user.sub as string;

    console.log(userId, 'userId');
    return this.paystackService.initializeOrderPayment({
      userId: userId,
      orderId: body.orderId,
      amount: body.amount,
      email: body.email,
    });
  }

  @Get('verify/:reference')
  async verifyPayment(@Param('reference') reference: string) {
    return this.paystackService.verifyPayment(reference);
  }

  @Post('webhook')
  async handleWebhook(
    @Body() payload: any,
    @Headers('x-paystack-signature') signature: string,
  ) {
    return this.paystackService.handleWebhook(payload, signature);
  }

  @Get('transactions')
  @UseGuards(JwtAuthGuard)
  async getUserTransactions(@CurrentUser() user) {
    const userId = user.sub as string;
    return this.paystackService.getUserTransactions(userId);
  }

  @Get('transaction/:reference')
  @UseGuards(JwtAuthGuard)
  async getTransaction(@Param('reference') reference: string) {
    return this.paystackService.getTransaction(reference);
  }

  @Get('transaction/all')
  async getAllTransaction() {
    return this.paystackService.getAllTransaction();
  }
}
