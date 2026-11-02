import { auth, db } from "@/lib/firebase";
import { FirebaseError } from "firebase/app";
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    updateProfile,
} from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";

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
        email,
        points: 0,
        createdAt: serverTimestamp(), // server time avoids wrong device clocks
    });
    return credential.user;
}

export async function loginUser(email: string, password: string) {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    return credential.user;
}

export async function logoutUser() {
    await signOut(auth);
}

/** Converts any thrown error into a message that is safe to show the user. */
export function getAuthErrorMessage(error: unknown): string {
    if (error instanceof FirebaseError) {
        switch (error.code) {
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
    return "Something went wrong. Please try again.";
}