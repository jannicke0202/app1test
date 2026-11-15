// Based on: TDS200 H26 lecture code, sessions 8-9 (api/authApi.ts): register/login/logout wrappers and GoogleAuthProvider.
// Changed by me: Google uses signInWithPopup (web) instead of the lecture's expo-auth-session flow.
// Sources:
//   - Firebase, Password authentication: https://firebase.google.com/docs/auth/web/password-auth
//   - Firebase, Google sign-in (signInWithPopup): https://firebase.google.com/docs/auth/web/google-signin
//   - Firebase, Manage users (updateProfile): https://firebase.google.com/docs/auth/web/manage-users
//   - Firebase, AuthErrorCodes (used in getAuthErrorMessage): https://firebase.google.com/docs/reference/js/auth#autherrorcodes
//   - Firestore, Add data / serverTimestamp: https://firebase.google.com/docs/firestore/manage-data/add-data

import { auth, db } from "@/lib/firebase";
import { FirebaseError } from "firebase/app";
import {
    createUserWithEmailAndPassword,
    GoogleAuthProvider,
    signInWithEmailAndPassword,
    signInWithPopup,
    signOut,
    updateProfile,
    User,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { Platform } from "react-native";

/**
 * Creates users/{uid} the first time someone signs in with a provider like Google.
 * Email/password users get theirs in registerUser, but social logins skip that step.
 */
async function ensureUserProfile(user: User) {
    const ref = doc(db, "users", user.uid);
    if ((await getDoc(ref)).exists()) return;
    await setDoc(ref, {
        displayName: user.displayName ?? user.email?.split("@")[0] ?? "Player",
        points: 0,
        createdAt: serverTimestamp(),
    });
}

/** Google sign-in via Firebase's popup flow. Web only. */
export async function loginWithGoogle() {
    if (Platform.OS !== "web") {
        throw new Error("google-web-only");
    }
    const credential = await signInWithPopup(auth, new GoogleAuthProvider());
    await ensureUserProfile(credential.user);
    return credential.user;
}

/**
 * Registers a new user in Firebase Auth, then creates the matching
 * users/{uid} document. That document holds data Auth cannot store
 * (points for the leaderboard later).
 */
export async function registerUser(
    email: string,
    password: string,
    displayName: string
) {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(credential.user, { displayName });
    await setDoc(doc(db, "users", credential.user.uid), {
        displayName,
        points: 0,
        createdAt: serverTimestamp(), // server time avoids wrong device clocks
    });
    return credential.user;
}

export async function loginUser(email: string, password: string) {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    // self heal: create users/{uid} if it doesn't exist yet (e.g. if the user was created in Auth but the app crashed before creating the Firestore doc)
    await ensureUserProfile(credential.user).catch((e) =>
        console.warn("profile check failed: ", e));
    return credential.user;
}

export async function logoutUser() {
    await signOut(auth);
}

/** Converts any thrown error into a message that is safe to show the user. */
export function getAuthErrorMessage(error: unknown): string {
    if (error instanceof FirebaseError) {
        switch (error.code) {
            case "auth/popup-closed-by-user":
            case "auth/cancelled-popup-request":
                return "Google sign-in was cancelled.";
            case "auth/popup-blocked":
                return "Your browser blocked the Google sign-in popup. Allow popups for this site and try again.";
            case "auth/account-exists-with-different-credential":
                return "An account with this email already exists using a different sign-in method.";
            case "auth/unauthorized-domain":
                return "This web address is not authorized for Google sign-in in Firebase.";
            case "auth/invalid-credential":
            case "auth/wrong-password":
            case "auth/user-not-found":
                return "Wrong email or password.";
            case "auth/invalid-email":
                return "That email address is not valid.";
            case "auth/email-already-in-use":
                return "An account with this email already exists.";
            case "auth/weak-password":
                return "Password must be at least 6 characters.";
            case "auth/network-request-failed":
                return "No network connection. Check your internet and try again.";
            case "auth/too-many-requests":
                return "Too many attempts. Please wait a moment and try again.";
            case "permission-denied":
                return "Account created, but saving your profile was denied by the database rules.";
        }
    }
    if (error instanceof Error && error.message === "google-web-only") {
        return "Google sign-in is only available in the web version of the app.";
    }
    return "Something went wrong. Please try again.";
}