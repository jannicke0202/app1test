import ChallengeCard from "@/components/ChallengeCard";
import ChallengeMap from "@/components/ChallengeMap";
import ErrorMessage from "@/components/ErrorMessage";
import LoadingView from "@/components/LoadingView";
import { ThemedText } from "@/components/ThemedText";
import { useChallenges } from "@/hooks/useChallenges";
import { useCurrentPosition } from "@/hooks/useCurrentPosition";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { View } from "react-native";

export default function MapScreen() {
  const router = useRouter();
  const { challenges, isLoading, error, refresh, getStatus } = useChallenges();
  const { position, denied } = useCurrentPosition();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const items = useMemo(
    () => challenges.map((challenge) => ({ challenge, status: getStatus(challenge.id) })),
    [challenges, getStatus]
  );

  if (isLoading) return <LoadingView message="Loading map..." />;
  if (error && challenges.length === 0) return <ErrorMessage message={error} onRetry={refresh} />;

  const selected = items.find((i) => i.challenge.id === selectedId);

  return (
    <View className="flex-1">
      <ChallengeMap items={items} selectedId={selectedId} onSelect={setSelectedId} userPosition={position} />

      {denied && (
        <View className="absolute left-4 right-4 top-4 rounded-lg bg-white p-3 dark:bg-gray-900">
          <ThemedText type="caption" themeColor="textSecondary">
            Location permission denied, so your position is not shown on the map.
          </ThemedText>
        </View>
      )}

      {/* Tapping a marker shows its card; tapping the card opens the details screen */}
      {selected && (
        <View className="absolute bottom-6 left-4 right-4">
          <ChallengeCard
            challenge={selected.challenge}
            status={selected.status}
            onPress={() =>
              router.push({ pathname: "/challenge/[id]", params: { id: selected.challenge.id } })
            }
          />
        </View>
      )}
    </View>
  );
}