import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseEnv = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const missingFirebaseEnv = Object.entries(firebaseEnv)
  .filter(([, value]) => !value)
  .map(([key]) => `VITE_FIREBASE_${key === 'apiKey' ? 'API_KEY' : key === 'authDomain' ? 'AUTH_DOMAIN' : key === 'projectId' ? 'PROJECT_ID' : 'APP_ID'}`);

export const hasFirebaseConfig = missingFirebaseEnv.length === 0;

const app = hasFirebaseConfig ? initializeApp(firebaseEnv) : null;

export const auth = app ? getAuth(app) : null;
export const googleProvider = app ? new GoogleAuthProvider() : null;

