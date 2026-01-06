/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Controller, Get, Post, Patch, Param, Body } from '@nestjs/common';
import { VerificationService } from './verification.service';
import { SubmitVerificationDto } from './dto/submit-verification.dto';
import { ApproveVerificationDto } from './dto/approve-verification.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
// import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
// import { JwtPayload } from 'src/auth/interfaces/jwt-payload.interface';

// @UseGuards(JwtAuthGuard)
@Controller('verification')
export class VerificationController {
  constructor(private readonly verificationService: VerificationService) {}

  @Post()
  submitVerification(
    @CurrentUser() user: any,
    @Body() verificationDto: SubmitVerificationDto,
  ) {
    return this.verificationService.submitVerification(
      user.sub,
      verificationDto,
    );
  }

  @Get('user/:userId')
  getVerifications(@Param('userId') userId: string) {
    return this.verificationService.getVerifications(userId);
  }

  @Get('pending')
  getPendingVerifications() {
    return this.verificationService.getPendingVerifications();
  }

  @Patch(':verificationId')
  approveVerification(
    @Param('verificationId') verificationId: string,
    @Body() approvalDto: ApproveVerificationDto,
  ) {
    return this.verificationService.approveVerification(
      verificationId,
      approvalDto,
    );
  }
}
