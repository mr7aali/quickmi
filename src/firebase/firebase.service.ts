import * as admin from 'firebase-admin';
import { Injectable } from '@nestjs/common';
import * as serviceAccount from './../config/firebase.serviceAccount.json';

@Injectable()
export class FirebaseService {
  constructor() {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
    });
  }

  verifyIdToken(idToken: string) {
    return admin.auth().verifyIdToken(idToken);
  }
}
