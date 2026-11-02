import ChallengeCard from "@/components/ChallengeCard";
import ErrorMessage from "@/components/ErrorMessage";
import LoadingView from "@/components/LoadingView";
import { useChallenges } from "@/hooks/useChallenges";
import { useRouter } from "expo-router";
import { FlatList, Text } from "react-native";

export default function ChallengesScreen() {
  const router = useRouter();
  const { challenges, isLoading, isRefreshing, error, refresh } = useChallenges();

  if (isLoading) return <LoadingView message="Loading challenges..." />;
  // Show the full-screen error only when there is nothing cached to display
  if (error && challenges.length === 0) return <ErrorMessage message={error} onRetry={refresh} />;

  return (
    <FlatList
      data={challenges}
      keyExtractor={(c) => c.id}
      contentContainerStyle={{ padding: 16, gap: 12 }}
      refreshing={isRefreshing}
      onRefresh={refresh}
      ListEmptyComponent={
        <Text className="mt-10 text-center text-gray-500">No challenges yet.</Text>
      }
      renderItem={({ item }) => (
        <ChallengeCard
          challenge={item}
          status="not_started"
          onPress={() => router.push({ pathname: "../challenge/[id]", params: { id: item.id } })}
        /> //added .. before challenge to go back one level in the path
      )}
    />
  );
}