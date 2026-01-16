import { Module } from '@nestjs/common';
// import { CallGateway } from './call.gateway';
// import { CallService } from './call.service';
import { PrismaService } from '../prisma/prisma.service';
import { CallGateway } from './call.gateway';
import { CallService } from './call.service';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [CallGateway, CallService, PrismaService],
  exports: [CallGateway, CallService], // ← MUST EXPORT BOTH
})
export class CallModule {}
