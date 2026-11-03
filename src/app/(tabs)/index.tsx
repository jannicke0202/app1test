import ChallengeCard from "@/components/ChallengeCard";
import ErrorMessage from "@/components/ErrorMessage";
import LoadingView from "@/components/LoadingView";
import { ThemedText } from "@/components/ThemedText";
import { useChallenges } from "@/hooks/useChallenges";
import { useRouter } from "expo-router";
import { FlatList, Pressable, Text, View } from "react-native";

export default function ChallengesScreen() {
  const router = useRouter();
  const { challenges, isLoading, isRefreshing, error, getStatus, refresh } = useChallenges();

  if (isLoading) return <LoadingView message="Loading challenges..." />;
  // Show the full-screen error only when there is nothing cached to display
  if (error && challenges.length === 0) return <ErrorMessage message={error} onRetry={refresh} />;

  return (
    <View className="flex-1">
      <FlatList
        data={challenges}
        keyExtractor={(c) => c.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 96, gap: 12 }}
        refreshing={isRefreshing}
        onRefresh={refresh}
        ListEmptyComponent={
          <ThemedText themeColor="textSecondary" className="mt-10 text-center">No challenges yet.</ThemedText>
        }
        renderItem={({ item }) => (
          <ChallengeCard
            challenge={item}
            status={getStatus(item.id)}
            onPress={() => router.push({ pathname: "/challenge/[id]", params: { id: item.id } })}
          /> //added .. before challenge to go back one level in the path
        )}
      />

      {/*floating button to create new challenge*/}
      <Pressable
        className="absolute bottom-6 right-6 h-14 w-14 items-center justify-center rounded-full bg-blue-600"
        onPress={() => router.push("/challenge/new")}
        accessibilityLabel="Create a new challenge"
      >
        <Text className="text-3xl text-white">+</Text>
      </Pressable>
    </View>
  );
}