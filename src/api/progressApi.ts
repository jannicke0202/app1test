import { ChallengeProgress } from "@/constants/types";
import { db } from "@/lib/firebase";
import { collection, doc, getDoc, getDocs, serverTimestamp, setDoc } from "firebase/firestore";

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