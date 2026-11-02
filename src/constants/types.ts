import { Timestamp } from "firebase/firestore";

/** Shape of the users/{uid} document in Firestore */
export interface UserProfile {
    displayName: string;
    email: string;
    points: number;
    createdAt: Timestamp;
}