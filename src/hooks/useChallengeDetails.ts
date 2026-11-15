// Based on: TDS200 H26 lecture code, sessions 3-12: useFocusEffect reload pattern.
// Sources:
//   - Expo Router, useFocusEffect: https://docs.expo.dev/router/reference/hooks/
//   - MDN, Promise.all(): https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all

import { getChallenge } from "@/api/challengeApi";
import { getProgress } from "@/api/progressApi";
import { Challenge, ChallengeProgress } from "@/constants/types";
import { useAuth } from "@/context/Authcontext";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

export function useChallengeDetails(id: string) {
    const { user } = useAuth();
    const [challenge, setChallenge] = useState<Challenge | null>(null);
    const [progress, setProgress] = useState<ChallengeProgress | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        try {
            setError(null);
            const [c, p] = await Promise.all([
                getChallenge(id),
                user ? getProgress(user.uid, id) : Promise.resolve(null),
            ]);
            setChallenge(c);
            setProgress(p);
        } catch {
            setError("Could not load this challenge. Check your connection and try again.");
        }
    }, [id, user]);

    // Reload on focus so the status is fresh after returning from the resolve screen
    useFocusEffect(
        useCallback(() => {
            load().finally(() => setIsLoading(false));
        }, [load])
    );

    return { challenge, progress, isLoading, error, reload: load };
}