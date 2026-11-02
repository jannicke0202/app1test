
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getApp, getApps, initializeApp } from "firebase/app";
import {
    Auth,
    getAuth,
    initializeAuth,
} from "firebase/auth";
// @ts-ignore: only exported in Firebase's React Native build; the typings don't include it
import { getReactNativePersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { Platform } from "react-native";

const firebaseConfig = {
    apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

// Fail loudly if .env is missing or not loaded, instead of cryptic Firebase errors later
if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
    throw new Error(
        "Firebase config missing. Check your .env file and restart with `npx expo start -c`."
    );
}

// Reuse the existing app on fast refresh so we never initialize twice
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

/**
 * Web uses the default browser persistence (getAuth).
 * Native needs AsyncStorage persistence so the login survives app restarts.
 */
function createAuth(): Auth {
    if (Platform.OS === "web") return getAuth(app);
    try {
        return initializeAuth(app, {
            persistence: getReactNativePersistence(AsyncStorage),
        });
    } catch {
        // initializeAuth throws if called twice (fast refresh), so reuse the instance
        return getAuth(app);
    }
}

export const auth = createAuth();
export const db = getFirestore(app);
export const storage = getStorage(app);