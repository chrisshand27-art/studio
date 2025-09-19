// src/lib/firebase.ts
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: 'studio-5326596852-32c21',
  appId: '1:558972137421:web:88b43e259a9b6124ce5e84',
  apiKey: 'AIzaSyB6f-f76oli6GsU4g6mdr1tRGyKJEujrOo',
  authDomain: 'studio-5326596852-32c21.firebaseapp.com',
  measurementId: '',
  messagingSenderId: '558972137421',
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
