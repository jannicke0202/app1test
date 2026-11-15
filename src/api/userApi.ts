// Structure based on: TDS200 H26 lecture code api/ modules (sessions 5-12).
// Sources:
//   - Firestore, Order and limit data (leaderboard: orderBy points desc + limit):
//     https://firebase.google.com/docs/firestore/query-data/order-limit-data
//   - TypeScript, Pick<T, K>: https://www.typescriptlang.org/docs/handbook/utility-types.html#picktype-keys

import { UserProfile } from "@/constants/types";
import { db } from "@/lib/firebase";
import { collection, doc, getDoc, getDocs, limit, orderBy, query } from "firebase/firestore";

export type LeaderboardEntry = Pick<UserProfile, "displayName" | "points"> & { id: string };

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
    const snap = await getDoc(doc(db, "users", uid));
    return snap.exists() ? (snap.data() as UserProfile) : null;
}

/** Top users by points. Only the fields the leaderboard shows are returned. */
export async function getLeaderboard(max = 10): Promise<LeaderboardEntry[]> {
    const snap = await getDocs(query(collection(db, "users"), orderBy("points", "desc"), limit(max)));
    return snap.docs.map((d) => ({
        id: d.id,
        displayName: d.data().displayName ?? "Anonymous",
        points: d.data().points ?? 0,
    }));
}