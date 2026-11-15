// Shared props for both map files, pattern from TDS200 H26 lecture code, session 12 (utils/mapUtils.ts).

import { Challenge, ChallengeStatus } from "@/constants/types";
import { LatLng } from "@/lib/geo";

export interface MapItem {
    challenge: Challenge;
    status: ChallengeStatus;
}

/** Both platform implementations accept exactly these props. */
export interface ChallengeMapProps {
    items: MapItem[];
    selectedId: string | null;
    onSelect: (challengeId: string) => void;
    /** The user's real position, or null if unknown or permission was denied. */
    userPosition: LatLng | null;
}

export const DEFAULT_CENTER: LatLng = { latitude: 59.9139, longitude: 10.7522 }; // Oslo

/** Centers on the average of all challenges, or on Oslo when there are none. */
export function getCenter(items: MapItem[]): LatLng {
    if (items.length === 0) return DEFAULT_CENTER;
    const sum = items.reduce(
        (acc, { challenge }) => ({
            latitude: acc.latitude + challenge.latitude,
            longitude: acc.longitude + challenge.longitude,
        }),
        { latitude: 0, longitude: 0 }
    );
    return { latitude: sum.latitude / items.length, longitude: sum.longitude / items.length };
}