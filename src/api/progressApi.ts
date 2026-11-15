// Structure based on: TDS200 H26 lecture code api/ modules (sessions 5-12).
// Sources:
//   - Firestore, Data model (subcollections users/{uid}/progress): https://firebase.google.com/docs/firestore/data-model
//   - Firestore, Transactions and batched writes (runTransaction): https://firebase.google.com/docs/firestore/manage-data/transactions
//   - Firestore, Increment a numeric value: https://firebase.google.com/docs/firestore/manage-data/add-data#increment_a_numeric_value
//   - Firestore, set() with { merge: true }: https://firebase.google.com/docs/firestore/manage-data/add-data#set_a_document

import { ChallengeProgress } from "@/constants/types";
import { db } from "@/lib/firebase";
import { collection, doc, getDoc, getDocs, increment, runTransaction, serverTimestamp, setDoc } from "firebase/firestore";

/** Each user has their own progress subcollection, so progress is tracked independently. */
const progressCollection = (uid: string) => collection(db, "users", uid, "progress");

export async function getProgress(uid: string, challengeId: string) {
    const snap = await getDoc(doc(db, "users", uid, "progress", challengeId));
    return snap.exists() ? (snap.data() as ChallengeProgress) : null;
}

/** All of a user's progress documents, keyed by challenge id. */
export async function getAllProgress(uid: string) {
    const snap = await getDocs(progressCollection(uid));
    const map: Record<string, ChallengeProgress> = {};
    snap.forEach((d) => {
        map[d.id] = d.data() as ChallengeProgress;
    });
    return map;
}

/** Marks a challenge "in progress". Does nothing if progress already exists, so it never resets a completed challenge. */
export async function startChallenge(uid: string, challengeId: string) {
    const ref = doc(db, "users", uid, "progress", challengeId);
    if ((await getDoc(ref)).exists()) return;
    await setDoc(ref, { status: "in_progress", startedAt: serverTimestamp(), photoUrls: [] });
}

export interface CompletionData {
    answer: string;
    photoUrls: string[];
    usedMockLocation: boolean;
    points: number;
}

/**
 * Marks a challenge completed and awards points in ONE transaction, so the two
 * writes succeed or fail together. The status check inside the transaction stops
 * double awards from a double tap or two devices.
 */
export async function completeChallenge(uid: string, challengeId: string, data: CompletionData) {
    const progressRef = doc(db, "users", uid, "progress", challengeId);
    const userRef = doc(db, "users", uid);

    // Source: https://firebase.google.com/docs/firestore/manage-data/transactions
    await runTransaction(db, async (tx) => {
        const snap = await tx.get(progressRef);
        if (snap.exists() && snap.data().status === "completed") {
            throw new Error("already-completed");
        }
        tx.set(
            progressRef,
            {
                status: "completed",
                answer: data.answer,
                photoUrls: data.photoUrls,
                usedMockLocation: data.usedMockLocation,
                completedAt: serverTimestamp(),
                ...(snap.exists() ? {} : { startedAt: serverTimestamp() }),
            },
            { merge: true }
        );
        // merge:true also creates the profile document if registration once failed halfway
        // Source: https://firebase.google.com/docs/firestore/manage-data/add-data#increment_a_numeric_value
        tx.set(userRef, { points: increment(data.points) }, { merge: true });
    });
}