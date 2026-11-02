import { Challenge, ChallengeInput } from "@/constants/types";
import { db } from "@/lib/firebase";
import {
    addDoc,
    collection,
    doc,
    getDoc,
    getDocs,
    orderBy,
    query,
    serverTimestamp,
} from "firebase/firestore";

const challengesRef = collection(db, "challenges");

/** Fetches all challenges, newest first. */
export async function getChallenges(): Promise<Challenge[]> {
    const snapshot = await getDocs(query(challengesRef, orderBy("createdAt", "desc")));
    return snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Challenge, "id">) }));
}

/** Fetches one challenge, or null if it does not exist. */
export async function getChallenge(id: string): Promise<Challenge | null> {
    const snap = await getDoc(doc(db, "challenges", id));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<Challenge, "id">) };
}

/** Creates a challenge owned by the given user. Returns the new document id. */
export async function createChallenge(input: ChallengeInput, uid: string): Promise<string> {
    const ref = await addDoc(challengesRef, {
        ...input,
        createdBy: uid,
        createdAt: serverTimestamp(),
    });
    return ref.id;
}