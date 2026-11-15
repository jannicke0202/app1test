// Based on: TDS200 H26 lecture code, sessions 8-12 (firebaseConfig.ts): EXPO_PUBLIC_* config and
//   getAuth (web) vs initializeAuth + AsyncStorage persistence (native).
// Extended by me: getApps() re-init guard, missing-config check, typed createAuth().
// Sources:
//   - Firebase, Add Firebase to your JavaScript project: https://firebase.google.com/docs/web/setup
//   - Expo, Environment variables: https://docs.expo.dev/guides/environment-variables/
//   - firebase-js-sdk issue #9316 (getReactNativePersistence missing from typings, reason for @ts-ignore):
//     https://github.com/firebase/firebase-js-sdk/issues/9316
//   - firebase-js-sdk issue #8332: https://github.com/firebase/firebase-js-sdk/issues/8332
//   - AsyncStorage: https://react-native-async-storage.github.io/async-storage/

import AsyncStorage from "@react-native-async-storage/async-storage";
import { getApp, getApps, initializeApp } from "firebase/app";
import {
    Auth,
    getAuth,
    initializeAuth,
} from "firebase/auth";
// Source: https://github.com/firebase/firebase-js-sdk/issues/9316 (known typings issue)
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
// Source: getApps()/getApp() in the Firebase app API, https://firebase.google.com/docs/reference/js/app
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

/**
 * Web uses the default browser persistence (getAuth).
 * Native needs AsyncStorage persistence so the login survives app restarts.
 */
// Based on TDS200 lecture firebaseConfig.ts (sessions 8-12)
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