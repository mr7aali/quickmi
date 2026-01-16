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
  Req,
} from '@nestjs/common';
import { PaystackService } from './paystack.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('payment')
export class PaystackController {
  constructor(private paystackService: PaystackService) {}

  @Post('wallet/topup')
  @UseGuards(JwtAuthGuard)
  async topupWallet(
    @Req() req,
    @Body() body: { amount: number; email: string; orderId: string },
  ) {
    const userId = req.user.id;
    return this.paystackService.initializeWalletTopup({
      amount: body.amount,
      email: body.email,
      userId: userId,
      orderId: body.orderId,
    });
  }

  @Post('order/initialize')
  @UseGuards(JwtAuthGuard)
  async initializeOrderPayment(
    @Req() req,
    @Body() body: { orderId: string; amount: number; email: string },
  ) {
    const userId = req.user.id;
    return this.paystackService.initializeOrderPayment(
      userId,
      body.orderId,
      body.amount,
      body.email,
    );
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
  async getUserTransactions(@Req() req) {
    const userId = req.user.id;
    return this.paystackService.getUserTransactions(userId);
  }

  @Get('transaction/:reference')
  @UseGuards(JwtAuthGuard)
  async getTransaction(@Param('reference') reference: string) {
    return this.paystackService.getTransaction(reference);
  }
}
