import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Next.js environment variables use process.env.NEXT_PUBLIC_*
const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
};

// Initialize Firebase only if it hasn't been initialized yet
// This prevents issues with hot reloading in development
let app;
if (typeof window !== 'undefined') {
    // Client-side only initialization
    app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
} else {
    // Server-side: return a mock or undefined
    // Firebase Auth should only run client-side
    app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
}

const auth = typeof window !== 'undefined' ? getAuth(app) : null;
const db = getFirestore(app);
const authProvider = new GoogleAuthProvider();

export { auth, authProvider, db };
