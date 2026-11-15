// Based on: TDS200 H26 lecture code, sessions 3-12: useFocusEffect reload pattern.
// Sources:
//   - Expo Router, useFocusEffect: https://docs.expo.dev/router/reference/hooks/
//   - MDN, Promise.all(): https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all

import { getAllProgress } from "@/api/progressApi";
import { getLeaderboard, getUserProfile, LeaderboardEntry } from "@/api/userApi";
import { UserProfile } from "@/constants/types";
import { useAuth } from "@/context/Authcontext";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

export function useProfile() {
    const { user } = useAuth();
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
    const [completedCount, setCompletedCount] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        if (!user) return;
        try {
            setError(null);
            const [p, board, progress] = await Promise.all([
                getUserProfile(user.uid),
                getLeaderboard(10),
                getAllProgress(user.uid),
            ]);
            setProfile(p);
            setLeaderboard(board);
            setCompletedCount(Object.values(progress).filter((x) => x.status === "completed").length);
        } catch {
            setError("Could not load your profile. Check your connection and try again.");
        }
    }, [user]);

    // Reload whenever the tab gains focus, so points are fresh after completing a challenge
    useFocusEffect(
        useCallback(() => {
            load().finally(() => setIsLoading(false));
        }, [load])
    );

    return { profile, leaderboard, completedCount, isLoading, error, reload: load };
}