import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

export const firebaseConfig = {
  apiKey: 'AIzaSyBD3_lb-1GAgw94kO-8ep1tLPtCQZm-7Y0',
  authDomain: 'ldr-fleet-b1f90.firebaseapp.com',
  projectId: 'ldr-fleet-b1f90',
  storageBucket: 'ldr-fleet-b1f90.firebasestorage.app',
  messagingSenderId: '649147928085',
  appId: '1:649147928085:web:72b99110b11210ee60481c',
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
