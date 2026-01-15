/* eslint-disable @typescript-eslint/no-floating-promises */
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { ValidationPipe } from '@nestjs/common';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { IoAdapter } from '@nestjs/platform-socket.io';

async function bootstrap() {
  console.log('🔍 Bootstrap function started...');
  console.log('📍 Current directory:', process.cwd());
  console.log('🌍 Environment:', process.env.NODE_ENV);
  console.log('🔌 PORT:', process.env.PORT);
  const app = await NestFactory.create(AppModule);

  // 🔥 CRITICAL: CORS must allow Railway domain
  app.enableCors({
    origin: [
      'http://localhost:3000',
      'http://localhost:5173',
      'https://quickmi-production.up.railway.app',
      /\.railway\.app$/, // Allow all Railway domains
      /\.ngrok-free\.dev$/, // Allow ngrok
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  });

  // 🔥 WebSocket adapter with Railway-specific config
  app.useWebSocketAdapter(new IoAdapter(app));

  // Swagger
  const config = new DocumentBuilder()
    .setTitle('QuickMi API')
    .setDescription('QuickMi API with WebSocket support')
    .setVersion('1.0')
    .build();
  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, documentFactory);
  SwaggerModule.setup('docs', app, documentFactory);

  app.useGlobalInterceptors(new ResponseInterceptor());
  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // 🔥 CRITICAL: Use Railway's PORT or fallback to 5000
  const port = process.env.PORT || 3000;

  // 🔥 IMPORTANT: Listen on 0.0.0.0 for Railway
  await app.listen(port, '0.0.0.0');

  console.log(`🚀 Server running on port: ${port}`);
  console.log(`📡 WebSocket gateway enabled`);
  console.log(`📚 API Docs: http://localhost:${port}/api`);
}

bootstrap();
