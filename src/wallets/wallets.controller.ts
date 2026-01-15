import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { WalletsService } from './wallets.service';
import { FundWalletDto } from './dto/fund-wallet.dto';
import { ProcessPaymentDto } from './dto/process-payment.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
// import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import type { JwtPayload } from 'src/auth/interfaces/jwt-payload.interface';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('wallets')
export class WalletsController {
  constructor(private readonly walletsService: WalletsService) {}

  @Get('balance')
  getWallet(@CurrentUser() user: JwtPayload) {
    return this.walletsService.getWallet(user.sub);
  }

  @Post('fund')
  fundWallet(@CurrentUser() user: JwtPayload, @Body() fundDto: FundWalletDto) {
    return this.walletsService.fundWallet(user.sub, fundDto);
  }

  @Post('payment')
  processPayment(
    @CurrentUser() user: JwtPayload,
    @Body() paymentDto: ProcessPaymentDto,
  ) {
    return this.walletsService.processPayment(user.sub, paymentDto);
  }

  @Get('transactions')
  getTransactionHistory(@CurrentUser() user: JwtPayload) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return this.walletsService.getTransactionHistory(user.sub);
  }

  @Post('withdraw')
  withdrawFunds(
    @CurrentUser() user: JwtPayload,
    @Body() body: { amount: number; bankDetails: string },
  ) {
    return this.walletsService.withdrawFunds(
      user.sub,
      body.amount,
      body.bankDetails,
    );
  }
}
