import { Pressable, Text, View } from "react-native";

export default function ErrorMessage({
    message,
    onRetry,
}: {
    message: string;
    onRetry?: () => void;
}) {
    return (
        <View className="flex-1 items-center justify-center gap-4 p-6">
            <Text className="text-center text-red-600">{message}</Text>
            {onRetry && (
                <Pressable className="rounded-lg bg-blue-600 px-5 py-2" onPress={onRetry}>
                    <Text className="font-semibold text-white">Try again</Text>
                </Pressable>
            )}
        </View>
    );
}