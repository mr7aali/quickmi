/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';

export const CLOUDINARY = 'CLOUDINARY';
export const CLOUDINARY_STORAGE = 'CLOUDINARY_STORAGE';

@Module({
  providers: [
    {
      provide: CLOUDINARY,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const cloudName = config.get<string>('CLOUDINARY_CLOUD_NAME');
        const apiKey = config.get<string>('CLOUDINARY_API_KEY');
        const apiSecret = config.get<string>('CLOUDINARY_API_SECRET');

        console.log('🔥 Cloudinary config:', {
          cloudName,
          apiKey,
        });

        cloudinary.config({
          cloud_name: cloudName,
          api_key: apiKey,
          api_secret: apiSecret,
        });

        return cloudinary;
      },
    },

    {
      provide: CLOUDINARY_STORAGE,
      inject: [CLOUDINARY],
      useFactory: (cloudinaryInstance: typeof cloudinary) => {
        console.log('✅ CloudinaryStorage created');

        return new CloudinaryStorage({
          cloudinary: cloudinaryInstance,
          params: {
            folder: 'driving-licenses',
            allowed_formats: ['jpg', 'png', 'jpeg'],
          } as any,
        });
      },
    },
  ],
  exports: [CLOUDINARY, CLOUDINARY_STORAGE],
})
export class CloudinaryModule {}
