// Profile screen based on: TDS200 H26 lecture code, sessions 7-12 (app/(tabs)/profilePage.tsx).
// Levels/leaderboard: own logic in lib/scoring.ts and components/Leaderboard.tsx.

import ErrorMessage from "@/components/ErrorMessage";
import Leaderboard from "@/components/Leaderboard";
import LoadingView from "@/components/LoadingView";
import Screen from "@/components/ScreenContainer";
import { ThemedText } from "@/components/ThemedText";
import { useAuth } from "@/context/Authcontext";
import { useProfile } from "@/hooks/useProfile";
import { getLevelInfo } from "@/lib/scoring";
import { Pressable, ScrollView, Text, View } from "react-native";

/** One number with a label, used in the stats row. */
function Stat({ label, value }: { label: string; value: string | number }) {
    return (
        <View className="flex-1 items-center gap-1 rounded-xl border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-gray-900">
            <ThemedText type="heading">{value}</ThemedText>
            <ThemedText type="caption" themeColor="textSecondary">{label}</ThemedText>
        </View>
    );
}

export default function ProfileScreen() {
    const { user, signOut } = useAuth();
    const { profile, leaderboard, completedCount, isLoading, error, reload } = useProfile();

    if (isLoading) return <LoadingView message="Loading profile..." />;
    if (error) return <ErrorMessage message={error} onRetry={reload} />;

    const points = profile?.points ?? 0;
    const level = getLevelInfo(points);

    return (
        <Screen>
            <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
                <View className="gap-1">
                    <ThemedText type="heading">{profile?.displayName ?? user?.displayName ?? "Player"}</ThemedText>
                    <ThemedText themeColor="textSecondary">{user?.email}</ThemedText>
                </View>
                <View className="flex-row gap-3">
                    <Stat label="Points" value={points} />
                    <Stat label="Level" value={level.level} />
                    <Stat label="Completed" value={completedCount} />
                </View>

                <View className="gap-2">
                    <ThemedText type="small" themeColor="textSecondary">
                        {level.pointsIntoLevel} / {level.pointsForNext} points to level {level.level + 1}
                    </ThemedText>
                    <View className="h-3 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                        <View className="h-3 rounded-full bg-blue-600" style={{ width: `${level.progress * 100}%` }} />
                    </View>
                </View>

                <ThemedText type="cardTitle">Leaderboard</ThemedText>
                <Leaderboard entries={leaderboard} currentUid={user?.uid} />

                {/* Seed challenges (dev) 
                <Pressable className="items-center rounded-lg bg-gray-700 py-3" onPress={async () => {
                    const count = await seedChallenges(user!.uid);
                    alert(`Seeded ${count} challenges`);
                }}>

                    <Text className="font-semibold text-white">Seed challenges (dev)</Text>
                </Pressable>
                */}

                <Pressable className="items-center rounded-lg bg-red-600 py-3" onPress={signOut}>
                    <Text className="font-semibold text-white">Log out</Text>
                </Pressable>

            </ScrollView>
        </Screen>
    );
}