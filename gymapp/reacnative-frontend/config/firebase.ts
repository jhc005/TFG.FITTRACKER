import { initializeApp, getApps } from 'firebase/app';
import { initializeAuth, getAuth, getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ─────────────────────────────────────────────────────────────────────────────
// IMPORTANTE: Rellena apiKey, messagingSenderId y appId desde:
// Firebase Console → Configuración del proyecto → General → Tus apps → Web
// ─────────────────────────────────────────────────────────────────────────────
const firebaseConfig = {
  apiKey: 'AIzaSyCxZPgukym7q7pvaoh7kfGLlGwcETLQzCA',
  authDomain: 'fittracker-70a0d.firebaseapp.com',
  projectId: 'fittracker-70a0d',
  storageBucket: 'fittracker-70a0d.firebasestorage.app',
  messagingSenderId: '233247856226',
  appId: '1:233247856226:web:28c2564d6c306b1ae8e33b',
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

let auth: ReturnType<typeof getAuth>;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch {
  auth = getAuth(app);
}

export { auth };
export default app;
