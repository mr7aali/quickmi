import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { ConfigModule } from '@nestjs/config';
import { UsersModule } from './users/users.module';
import { OrdersModule } from './orders/orders.module';
import { RidersModule } from './riders/riders.module';
import { MerchantsModule } from './merchants/merchants.module';
import { WalletsModule } from './wallets/wallets.module';
import { TrackingModule } from './tracking/tracking.module';
import { ChatModule } from './chat/chat.module';
import { VerificationModule } from './verification/verification.module';
import { RestrictionsModule } from './restrictions/restrictions.module';
import { NotificationsModule } from './notifications/notifications.module';
import { RatingsModule } from './ratings/ratings.module';
import { AuthModule } from './auth/auth.module';
// import { UploadsModule } from './uploads/uploads.module';
import { DrivingLicenseModule } from './driving-license/driving-license.module';
import { VehicleInformationModule } from './vehicle-info/vehicle-information.module';
import { NationalIdModule } from './national-id/national-id.module';
import { CallModule } from './call/call.module';
import { PaystackModule } from './paystack/paystack.module';

@Module({
  imports: [
    PrismaModule,
    ConfigModule.forRoot({
      isGlobal: true,
      // envFilePath: '.env',
    }),
    UsersModule,
    OrdersModule,
    RidersModule,
    MerchantsModule,
    WalletsModule,
    TrackingModule,
    ChatModule,
    VerificationModule,
    RestrictionsModule,
    NotificationsModule,
    RatingsModule,
    AuthModule,
    // UploadsModule,
    DrivingLicenseModule,
    VehicleInformationModule,
    NationalIdModule,
    CallModule,
    PaystackModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
