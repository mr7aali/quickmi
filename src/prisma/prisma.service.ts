/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from 'src/generated/prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private pool: Pool;

  constructor(private readonly configService: ConfigService) {
    const databaseUrl = configService.get<string>('DATABASE_URL');
    if (!databaseUrl) {
      throw new Error('DATABASE_URL is not defined');
    }

    console.log('🔧 Initializing Prisma with PostgreSQL adapter...');

    const pool = new Pool({
      connectionString: databaseUrl,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
      ssl: {
        rejectUnauthorized: false,
      },
      keepAlive: true,
      keepAliveInitialDelayMillis: 10000,
    });
    const adapter = new PrismaPg(pool);
    super({
      adapter,
      log: ['error', 'warn'],
    });
    this.pool = pool;

    console.log('✅ Prisma adapter configured');
  }

  async onModuleInit() {
    console.log('🔄 Initializing database connection...');

    try {
      // Just connect, don't test with a query yet
      await this.$connect();
      console.log('✅ Prisma connected to PostgreSQL');

      // Test connection in background (non-blocking)
      this.testConnection();
    } catch (error) {
      console.error('❌ Database connection failed:', error);
      // Don't throw - allow server to start even if DB is down
      console.warn('⚠️  Server will start without database connection');
    }
  }

  // Test connection asynchronously without blocking startup
  private async testConnection() {
    try {
      await this.$queryRaw`SELECT 1 as test`;
      console.log('✅ Database query test successful');
    } catch (error) {
      console.error('❌ Database query test failed:', error.message);
    }
  }

  async onModuleDestroy() {
    console.log('🔌 Disconnecting from database...');
    try {
      await this.$disconnect();
      await this.pool.end();
      console.log('✅ Database disconnected');
    } catch (error) {
      console.error('❌ Error disconnecting:', error);
    }
  }
}
