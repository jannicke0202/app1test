import { useAuth } from "@/context/Authcontext";
import { seedChallenges } from "@/lib/seedChallenges";
import { Pressable, Text, View } from "react-native";

export default function ProfileScreen() {
    const { user, signOut } = useAuth();
    return (
        <View className="flex-1 items-center justify-center gap-4">
            <Text className="text-lg">{user?.displayName ?? user?.email}</Text>

            <Pressable className="rounded-lg bg-red-600 px-6 py-3" onPress={signOut}>
                <Text className="font-semibold text-white">Log out</Text>
            </Pressable>
            <Pressable
                className="rounded-lg bg-gray-700 px-6 py-3"
                onPress={async () => alert(`Seeded ${await seedChallenges(user!.uid)} challenges`)}
            >
                <Text className="font-semibold text-white">Seed challenges (dev)</Text>
            </Pressable>
        </View>
    );
}