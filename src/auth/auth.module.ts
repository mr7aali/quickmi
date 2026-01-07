import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './strategies/jwt.strategy';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { FirebaseModule } from 'src/firebase/firebase.module';
import { TwilioService } from './twilio.service';
// import { FirebaseService } from 'src/firebase/firebase.service';

@Module({
  imports: [
    PrismaModule, // ✅ REQUIRED
    FirebaseModule, // 🔥 THIS FIXES YOUR ERROR
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'secret123',
      signOptions: { expiresIn: '15m' },
    }),
  ],
  controllers: [AuthController],
  providers: [JwtStrategy, AuthService, AuthService, TwilioService],
  exports: [JwtModule, AuthService],
})
export class AuthModule {}
