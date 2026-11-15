// Map tab based on: TDS200 H26 lecture code, session 12 (maps). Map engine: see components/ChallengeMap.tsx.
// Sources:
//   - Expo Router, Navigation (router.push): https://docs.expo.dev/router/basics/navigation/

import ChallengeCard from "@/components/ChallengeCard";
import ChallengeMap from "@/components/ChallengeMap";
import ErrorMessage from "@/components/ErrorMessage";
import LoadingView from "@/components/LoadingView";
import { ThemedText } from "@/components/ThemedText";
import { useChallenges } from "@/hooks/useChallenges";
import { useCurrentPosition } from "@/hooks/useCurrentPosition";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, View } from "react-native";

export default function MapScreen() {
  const router = useRouter();
  const { challenges, isLoading, error, refresh, getStatus } = useChallenges();
  const { position, denied } = useCurrentPosition();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // Lets the user close the permission notice; all hooks stay above the early returns below
  const [noticeDismissed, setNoticeDismissed] = useState(false);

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

      {denied && !noticeDismissed && (
        <View className="absolute right-3 top-16 flex-row items-start gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 dark:border-gray-700 dark:bg-gray-900"
          style={{ zIndex: 1000, width: 260, maxWidth: "90%" }}>

          <ThemedText type="caption" themeColor="textSecondary" className="flex-1">
            Location permission denied, so your position is not shown on the map.
          </ThemedText>

          <Pressable
            onPress={() => setNoticeDismissed(true)}
            accessibilityLabel="Dismiss notice"
            hitSlop={12}
          >
            <ThemedText type="smallBold">🗙</ThemedText>
          </Pressable>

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