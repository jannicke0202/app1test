import { ActivityIndicator, View } from "react-native";
import { ThemedText } from "./ThemedText";

export default function LoadingView({ message = "Loading..." }: { message?: string }) {
    return (
        <View className="flex-1 items-center justify-center gap-3 bg-white">
            <ActivityIndicator size="large" />
            <ThemedText className="text-gray-500">{message}</ThemedText>
        </View>
    );
}