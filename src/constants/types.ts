// Own data types for the Firestore documents (see README, Firebase data model).
// Sources:
//   - Firestore Timestamp type: https://firebase.google.com/docs/reference/js/firestore_.timestamp

import { Timestamp } from "firebase/firestore";

/** Shape of the users/{uid} document in Firestore */
export interface UserProfile {
    displayName: string;
    points: number;
    createdAt: Timestamp;
}

export type Difficulty = "easy" | "medium" | "hard";
export type ChallengeStatus = "not_started" | "in_progress" | "completed";

/** Shape of a challenges/{id} document, plus its id */
export interface Challenge {
    id: string;
    title: string;
    description: string;
    question: string;
    correctAnswer: string;
    latitude: number;
    longitude: number;
    radiusMeters: number; // how close the user must be to complete it
    category: string;
    difficulty: Difficulty;
    points: number;
    createdBy: string; // uid of the creator, used later for edit/delete rights
    createdAt: Timestamp;
}

/** What the create form provides. The API adds id, createdBy and createdAt. */
export type ChallengeInput = Omit<Challenge, "id" | "createdBy" | "createdAt">;

/** Shape of users/{uid}/progress/{challengeId}. "Not started" = no document. */
export interface ChallengeProgress {
    status: Exclude<ChallengeStatus, "not_started">;
    startedAt: Timestamp;
    answer?: string;
    photoUrls: string[];
    completedAt?: Timestamp;
    usedMockLocation?: boolean;
}

/** A photo chosen or taken by the user, before it is uploaded. */
export interface PickedPhoto {
    uri: string;            // for preview and upload
    mimeType?: string;
}