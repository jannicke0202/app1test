// Own component. Pressable list item pattern from TDS200 H26 lecture code, session 2 (components & navigation).
//   - React Native, Pressable: https://reactnative.dev/docs/pressable

import { Challenge, ChallengeStatus } from "@/constants/types";
import { Pressable, View } from "react-native";
import StatusBadge from "./StatusBadge";
import { ThemedText } from "./ThemedText";

interface Props {
    challenge: Challenge;
    status: ChallengeStatus;
    onPress: () => void;
}

export default function ChallengeCard({ challenge, status, onPress }: Props) {
    return (
        <Pressable onPress={onPress} className="gap-2 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
            <View className="flex-row items-center justify-between">
                <ThemedText type="cardTitle" className="flex-1 pr-2">
                    {challenge.title}
                </ThemedText>
                <StatusBadge status={status} />
            </View>
            <ThemedText type="caption" themeColor="textSecondary" numberOfLines={2}>
                {challenge.description}
            </ThemedText>
            <ThemedText type="caption" themeColor="textSecondary" className="text-xs">
                {challenge.category} · {challenge.difficulty} · {challenge.points} pts
            </ThemedText>
        </Pressable>
    );
}