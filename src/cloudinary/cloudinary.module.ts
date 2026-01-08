/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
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
          apiKey: apiKey ? '***' + apiKey.slice(-4) : 'missing',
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
          params: async (req, file) => {
            return {
              folder: 'driving-licenses',
              allowed_formats: ['jpg', 'png', 'jpeg'],
              public_id: `${Date.now()}-${file.originalname.split('.')[0]}`,
            };
          },
        });
      },
    },
  ],
  exports: [CLOUDINARY, CLOUDINARY_STORAGE],
})
export class CloudinaryModule {}
