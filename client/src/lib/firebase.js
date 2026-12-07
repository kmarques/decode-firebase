import { initializeApp } from "firebase/app";
import { getAuth, connectAuthEmulator, GoogleAuthProvider } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getStorage, connectStorageEmulator } from "firebase/storage";

const app = initializeApp({
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET
});

export const providers = {
    google: new GoogleAuthProvider()
}

export const auth = getAuth(app);
export const firestore = getFirestore(app);
export const storage = getStorage(app);

if (import.meta.env.VITE_DEV) {
    connectAuthEmulator(auth, import.meta.env.VITE_DEV_AUTH_EMULATOR_URL);

    const firestoreUrl = new URL(import.meta.env.VITE_DEV_FIRESTORE_EMULATOR_URL);
    connectFirestoreEmulator(firestore, firestoreUrl.hostname, Number(firestoreUrl.port));

    const storageUrl = new URL(import.meta.env.VITE_DEV_STORAGE_EMULATOR_URL);
    connectStorageEmulator(storage, storageUrl.hostname, Number(storageUrl.port));
}