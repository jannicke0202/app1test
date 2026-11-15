// Own component. NativeWind styling (TDS200 lecture session 10).

import { ChallengeStatus } from "@/constants/types";
import { Text, View } from "react-native";

const STYLES: Record<ChallengeStatus, { label: string; bg: string; text: string }> = {
    not_started: { label: "Not started", bg: "bg-gray-200", text: "text-gray-700" },
    in_progress: { label: "In progress", bg: "bg-yellow-200", text: "text-yellow-800" },
    completed: { label: "Completed", bg: "bg-green-200", text: "text-green-800" },
};

export default function StatusBadge({ status }: { status: ChallengeStatus }) {
    const s = STYLES[status];
    return (
        <View className={`rounded-full px-3 py-1 ${s.bg}`}>
            <Text className={`text-xs font-semibold ${s.text}`}>{s.label}</Text>
        </View>
    );
}