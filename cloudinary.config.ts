// /* eslint-disable @typescript-eslint/no-unsafe-assignment */
// /* eslint-disable @typescript-eslint/no-unsafe-call */
// import { ConfigService } from '@nestjs/config';
// import { v2 as cloudinary } from 'cloudinary';
// import { CloudinaryStorage } from 'multer-storage-cloudinary';

// // cloudinary.config({
// //   cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
// //   api_key: process.env.CLOUDINARY_API_KEY,
// //   api_secret: process.env.CLOUDINARY_API_SECRET,
// // });
// export const CloudinaryProvider = {
//   provide: 'CLOUDINARY',
//   inject: [ConfigService],
//   useFactory: (configService: ConfigService) => {
//     const cloud_name = configService.get<string>('CLOUDINARY_CLOUD_NAME');
//     const api_key = configService.get<string>('CLOUDINARY_API_KEY');
//     const api_secret = configService.get<string>('CLOUDINARY_API_SECRET');
//     console.log(cloud_name, api_key, cloud_name);
//     cloudinary.config({
//       cloud_name,
//       api_key,
//       api_secret,
//     });

//     return cloudinary;
//   },
// };

// // export default cloudinary;

// export const cloudinaryStorage = new CloudinaryStorage({
//   cloudinary,
//   params: {
//     folder: 'driving-licenses',
//     allowed_formats: ['jpg', 'png', 'jpeg'],
//   } as any,
// });
