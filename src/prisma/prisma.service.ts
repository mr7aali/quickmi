import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from 'src/generated/prisma/client';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    const pool = new Pool({
      connectionString: ConfigService.get<string>('DATABASE_URL') as string,
    });
    const adapter = new PrismaPg(pool);
    super({ adapter });
  }

  async onModuleInit() {
    try {
      await this.$connect();
      // 🔍 Connection test
      await this.$queryRaw`SELECT 1`;

      console.log('✅ Prisma connected to PostgreSQL successfully');
    } catch (error) {
      console.error('❌ Prisma failed to connect to PostgreSQL', error);
      throw error;
    }
  }

  async onModuleDestroy() {
    console.log('disconnect the database');
    await this.$disconnect();
  }
}
