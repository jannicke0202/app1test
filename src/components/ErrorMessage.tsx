// Own component (Enhanced Error Handling extension).

import { Pressable, View } from "react-native";
import { ThemedText } from "./ThemedText";

export default function ErrorMessage({
    message,
    onRetry,
}: {
    message: string;
    onRetry?: () => void;
}) {
    return (
        <View className="flex-1 items-center justify-center gap-4 p-6">
            <ThemedText type="error" className="text-center">
                {message}
            </ThemedText>
            {onRetry && (
                <Pressable className="rounded-lg bg-blue-600 px-5 py-2" onPress={onRetry}>
                    <ThemedText type="default" themeColor="text" className="font-semibold">
                        Try again
                    </ThemedText>
                </Pressable>
            )}
        </View>
    );
}