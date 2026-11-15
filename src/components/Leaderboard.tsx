// Own component (Progress and Scoring extension). NativeWind styling from TDS200 lecture session 10.
//   - NativeWind dark: variant: https://www.nativewind.dev/

import { LeaderboardEntry } from "@/api/userApi";
import { ThemedText } from "@/components/ThemedText";
import { View } from "react-native";

interface Props {
    entries: LeaderboardEntry[];
    currentUid?: string;
}

export default function Leaderboard({ entries, currentUid }: Props) {
    if (entries.length === 0) {
        return <ThemedText themeColor="textSecondary">No players yet.</ThemedText>;
    }
    return (
        <View className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700">
            {entries.map((entry, index) => {
                const isMe = entry.id === currentUid;
                return (
                    <View
                        key={entry.id}
                        className={`flex-row items-center gap-3 px-4 py-3 ${isMe ? "bg-blue-100 dark:bg-blue-950" : "bg-white dark:bg-gray-900"
                            } ${index > 0 ? "border-t border-gray-200 dark:border-gray-700" : ""}`}
                    >
                        <ThemedText type="smallBold" className="w-6">{index + 1}</ThemedText>
                        <ThemedText className="flex-1" numberOfLines={1}>
                            {entry.displayName}{isMe ? " (you)" : ""}
                        </ThemedText>
                        <ThemedText type="smallBold">{entry.points} pts</ThemedText>
                    </View>
                );
            })}
        </View>
    );
}