import { getChallenges } from "@/api/challengeApi";
import { Challenge } from "@/constants/types";
import { useFocusEffect } from "expo-router";
import { FirebaseError } from "firebase/app";
import { useCallback, useState } from "react";

/** Turns Firebase errors into readable messages. */
function toMessage(e: unknown): string {
    if (e instanceof FirebaseError) {
        if (e.code === "permission-denied") return "You don't have permission to view challenges.";
        if (e.code === "unavailable") return "Can't reach the server. Check your connection.";
    }
    return "Could not load challenges. Please try again.";
}

export function useChallenges() {
    const [challenges, setChallenges] = useState<Challenge[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        try {
            setError(null);
            setChallenges(await getChallenges());
        } catch (e) {
            setError(toMessage(e));
        }
    }, []);
    // Runs every time the screen comes into focus, so new challenges
    // appear after creating or seeding without a manual refresh.
    useFocusEffect(
        useCallback(() => {
            load().finally(() => setIsLoading(false));
        }, [load])
    );

    /** Used by pull-to-refresh and the retry button. */
    const refresh = useCallback(async () => {
        setIsRefreshing(true);
        await load();
        setIsRefreshing(false);
    }, [load]);

    return { challenges, isLoading, isRefreshing, error, refresh };
}