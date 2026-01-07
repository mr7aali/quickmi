import { Module } from '@nestjs/common';
import { FirebaseService } from './firebase.service';

@Module({
  providers: [FirebaseService],
  exports: [FirebaseService], // 🔥 VERY IMPORTANT
})
export class FirebaseModule {}
