// Own component. NativeWind styling (TDS200 lecture session 10).

import { ThemedText } from "@/components/ThemedText";
import { ReactNode } from "react";
import { Text, View } from "react-native";

interface Props {
    title: string;
    done: boolean;
    children: ReactNode;
}

export default function RequirementCard({ title, done, children }: Props) {
    return (
        <View className="gap-3 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
            <View className="flex-row items-center gap-2">
                <View
                    className={`h-6 w-6 items-center justify-center rounded-full ${done ? "bg-green-600" : "bg-gray-300 dark:bg-gray-600"
                        }`}
                >
                    <Text className="text-xs font-bold text-white">{done ? "✓" : ""}</Text>
                </View>
                <ThemedText type="smallBold">{title}</ThemedText>
            </View>
            {children}
        </View>
    );
}