/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
// import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from 'src/generated/prisma/client';
// import { PrismaClient } from './../../generated/prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    const adapter = new PrismaPg(pool);
    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();
  }

  //   async onModuleInit() {
  //     try {
  //       await this.$connect();

  //       // 🔍 Connection test
  //       await this.$queryRaw`SELECT 1`;

  //       console.log('✅ Prisma connected to PostgreSQL successfully');
  //     } catch (error) {
  //       console.error('❌ Prisma failed to connect to PostgreSQL', error);
  //       throw error;
  //     }
  //   }

  async onModuleDestroy() {
    console.log('disconnect the database');
    await this.$disconnect();
  }
}
