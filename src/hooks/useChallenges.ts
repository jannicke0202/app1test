// Based on: TDS200 H26 lecture code, sessions 3-12: useFocusEffect + useCallback reload and pull-to-refresh state.
// Sources:
//   - Expo Router, useFocusEffect: https://docs.expo.dev/router/reference/hooks/
//   - Firebase, FirebaseError / error codes: https://firebase.google.com/docs/reference/js/app.firebaseerror
//   - MDN, Promise.all(): https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all

import { getChallenges } from "@/api/challengeApi";
import { getAllProgress } from "@/api/progressApi";
import { Challenge, ChallengeProgress, ChallengeStatus } from "@/constants/types";
import { useAuth } from "@/context/Authcontext";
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
    const { user } = useAuth();
    const [challenges, setChallenges] = useState<Challenge[]>([]);
    const [progress, setProgress] = useState<Record<string, ChallengeProgress>>({});
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        try {
            setError(null);
            const [c, p] = await Promise.all([
                getChallenges(),
                user ? getAllProgress(user.uid) : Promise.resolve({})
            ]);
            setChallenges(c);
            setProgress(p);
        } catch (e) {
            setError(toMessage(e));
        }
    }, [user]);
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

    /** No progress document means the user has not started the challenge. */
    const getStatus = (challengeId: string): ChallengeStatus =>
        progress[challengeId]?.status ?? "not_started";

    return { challenges, isLoading, isRefreshing, error, refresh, getStatus };
}