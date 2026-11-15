// Own hook. Uses lib/challengeFilters.ts.
// Sources:
//   - TypeScript, Generics / keyof (setFilter<K extends keyof Filters>):
//     https://www.typescriptlang.org/docs/handbook/2/keyof-types.html

import { Challenge, ChallengeStatus } from "@/constants/types";
import {
    applyFilters, DEFAULT_FILTERS, Filters, getCategories, sortChallenges, SortKey,
} from "@/lib/challengeFilters";
import { LatLng } from "@/lib/geo";
import { useState } from "react";

export function useChallengeFilters(
    challenges: Challenge[],
    getStatus: (id: string) => ChallengeStatus,
    position: LatLng | null,
    sort: SortKey
) {
    const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);

    // Cheap enough to recompute on each render at this data size
    const visible = sortChallenges(applyFilters(challenges, filters, getStatus), sort, position);
    const categories = getCategories(challenges);

    const setFilter = <K extends keyof Filters>(key: K, value: Filters[K]) =>
        setFilters((prev) => ({ ...prev, [key]: value }));

    const reset = () => setFilters(DEFAULT_FILTERS);

    const isFiltering =
        filters.status !== "all" || filters.difficulty !== "all" || filters.category !== "all";

    return { visible, categories, filters, setFilter, reset, isFiltering };
}