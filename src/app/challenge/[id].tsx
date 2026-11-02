import { useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";

export default function ChallengeDetails() {
    const { id } = useLocalSearchParams<{ id: string }>();
    return (
        <View className="flex-1 items-center justify-center">
            <Text>Details for {id} (coming next)</Text>
        </View>
    );
}