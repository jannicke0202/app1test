import { ActivityIndicator, Text, View } from "react-native";

export default function LoadingView({ message = "Loading..." }: { message?: string }) {
    return (
        <View className="flex-1 items-center justify-center gap-3 bg-white dark:bg-black">
            <ActivityIndicator size="large" />
            <Text className="text-gray-500">{message}</Text>
        </View>
    );
}