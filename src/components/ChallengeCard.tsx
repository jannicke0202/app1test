import { Challenge, ChallengeStatus } from "@/constants/types";
import { Pressable, Text, View } from "react-native";
import StatusBadge from "./StatusBadge";

interface Props {
    challenge: Challenge;
    status: ChallengeStatus;
    onPress: () => void;
}

export default function ChallengeCard({ challenge, status, onPress }: Props) {
    return (
        <Pressable onPress={onPress} className="gap-2 rounded-xl border border-gray-200 bg-white p-4">
            <View className="flex-row items-center justify-between">
                <Text className="flex-1 pr-2 text-lg font-semibold text-black">{challenge.title}</Text>
                <StatusBadge status={status} />
            </View>
            <Text className="text-gray-600" numberOfLines={2}>
                {challenge.description}
            </Text>
            <Text className="text-xs text-gray-500">
                {challenge.category} · {challenge.difficulty} · {challenge.points} pts
            </Text>
        </Pressable>
    );
}