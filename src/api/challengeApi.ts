// Based on: TDS200 H26 lecture code, sessions 5-12 (api/postApi.ts): Firestore CRUD with addDoc, getDocs,
//   getDoc, updateDoc, deleteDoc, query + orderBy and serverTimestamp.
// Sources:
//   - Firestore, Add data: https://firebase.google.com/docs/firestore/manage-data/add-data
//   - Firestore, Get data: https://firebase.google.com/docs/firestore/query-data/get-data
//   - Firestore, Order and limit data: https://firebase.google.com/docs/firestore/query-data/order-limit-data
//   - Firestore, Delete data: https://firebase.google.com/docs/firestore/manage-data/delete-data

import { Challenge, ChallengeInput } from "@/constants/types";
import { db } from "@/lib/firebase";
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    orderBy,
    query,
    serverTimestamp,
    updateDoc,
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

/** Updates the editable fields. createdBy and createdAt are left untouched. */
export async function updateChallenge(id: string, input: ChallengeInput): Promise<void> {
    await updateDoc(doc(db, "challenges", id), { ...input });
}

export async function deleteChallenge(id: string): Promise<void> {
    await deleteDoc(doc(db, "challenges", id));
}