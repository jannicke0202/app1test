// Own filter/sort logic. Distance sort uses distanceMeters from lib/geo.ts (haversine, see geo.ts).
// Sources:
//   - MDN, Array.prototype.sort(): https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort
//   - Firestore Timestamp.toMillis(): https://firebase.google.com/docs/reference/js/firestore_.timestamp

import { Challenge, ChallengeStatus, Difficulty } from "@/constants/types";
import { distanceMeters, LatLng } from "@/lib/geo";

export interface Filters {
    status: ChallengeStatus | "all";
    difficulty: Difficulty | "all";
    category: string; // "all" or a category name
}

export type SortKey = "newest" | "points" | "difficulty" | "distance";

export const DEFAULT_FILTERS: Filters = { status: "all", difficulty: "all", category: "all" };

const DIFFICULTY_RANK: Record<Difficulty, number> = { easy: 1, medium: 2, hard: 3 };

/** Keeps only the challenges matching every active filter. */
export function applyFilters(
    challenges: Challenge[],
    filters: Filters,
    getStatus: (id: string) => ChallengeStatus
): Challenge[] {
    return challenges.filter(
        (c) =>
            (filters.status === "all" || getStatus(c.id) === filters.status) &&
            (filters.difficulty === "all" || c.difficulty === filters.difficulty) &&
            (filters.category === "all" || c.category.toLowerCase() === filters.category.toLowerCase())
    );
}

/** Returns a sorted copy. "distance" falls back to newest when the position is unknown. */
export function sortChallenges(
    challenges: Challenge[],
    sort: SortKey,
    position: LatLng | null
): Challenge[] {
    const copy = [...challenges];
    const created = (c: Challenge) => c.createdAt?.toMillis?.() ?? 0;

    switch (sort) {
        case "points":
            return copy.sort((a, b) => b.points - a.points);
        case "difficulty":
            return copy.sort((a, b) => DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty]);
        case "distance":
            if (!position) return copy.sort((a, b) => created(b) - created(a));
            return copy.sort((a, b) => distanceMeters(position, a) - distanceMeters(position, b));
        default:
            return copy.sort((a, b) => created(b) - created(a));
    }
}

/** Unique categories (case-insensitive), for the category chips. */
export function getCategories(challenges: Challenge[]): string[] {
    const seen = new Map<string, string>();
    challenges.forEach((c) => {
        const key = c.category.toLowerCase();
        if (!seen.has(key)) seen.set(key, c.category);
    });
    return [...seen.values()].sort();
}