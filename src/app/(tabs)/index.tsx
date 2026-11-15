// List screen based on: TDS200 H26 lecture code, sessions 3-12 (FlatList with refreshing/onRefresh, router.push).
// Sources:
//   - React Native, FlatList (ListEmptyComponent, refreshing, onRefresh): https://reactnative.dev/docs/flatlist
//   - Expo Router, Navigation (router.push with pathname + params): https://docs.expo.dev/router/basics/navigation/

import ChallengeCard from "@/components/ChallengeCard";
import ErrorMessage from "@/components/ErrorMessage";
import FilterPanel from "@/components/FilterPanel";
import LoadingView from "@/components/LoadingView";
import Screen from "@/components/ScreenContainer";
import { ThemedText } from "@/components/ThemedText";
import { useChallengeFilters } from "@/hooks/useChallengeFilters";
import { useChallenges } from "@/hooks/useChallenges";
import { useCurrentPosition } from "@/hooks/useCurrentPosition";
import { SortKey } from "@/lib/challengeFilters";
import { useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";

export default function ChallengesScreen() {
  const router = useRouter();
  const { challenges, isLoading, isRefreshing, error, refresh, getStatus } = useChallenges();
  const [sort, setSort] = useState<SortKey>("newest");
  const [panelOpen, setPanelOpen] = useState(false);
  // The location permission is only requested once "Nearest" has been chosen
  const { position, denied } = useCurrentPosition(sort === "distance");
  const f = useChallengeFilters(challenges, getStatus, position, sort);

  const clearAll = () => {
    f.reset();
    setSort("newest");
  };

  // Number shown on the Filters button: active filters plus a non-default sort
  const activeCount =
    [f.filters.status, f.filters.difficulty, f.filters.category].filter((v) => v !== "all").length +
    (sort !== "newest" ? 1 : 0);

  if (isLoading) return <LoadingView message="Loading challenges..." />;
  if (error && challenges.length === 0) return <ErrorMessage message={error} onRetry={refresh} />;

  return (
    <Screen>
      <View className="gap-2 px-4 pb-1 pt-4">
        <View className="flex-row items-center justify-between">
          <ThemedText type="caption" themeColor="textSecondary">
            Showing {f.visible.length} of {challenges.length} challenges
          </ThemedText>
          <Pressable
            className="flex-row items-center gap-2 rounded-lg border border-blue-600 px-4 py-2"
            onPress={() => setPanelOpen(true)}
            accessibilityLabel="Open filters"
          >
            <Text className="font-semibold text-blue-600">Filters</Text>
            {activeCount > 0 && (
              <View className="h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1">
                <Text className="text-xs font-bold text-white">{activeCount}</Text>
              </View>
            )}
          </Pressable>
        </View>

        {sort === "distance" && !position && (
          <ThemedText type="caption" themeColor="textSecondary">
            {denied ? "Location permission denied, so sorting by newest instead." : "Finding your location..."}
          </ThemedText>
        )}
      </View>

      <FlatList
        data={f.visible}
        keyExtractor={(c) => c.id}
        // Extra bottom padding so the floating button never covers the last card
        contentContainerStyle={{ padding: 16, paddingBottom: 96, gap: 12 }}
        refreshing={isRefreshing}
        onRefresh={refresh}
        ListEmptyComponent={
          <View className="mt-10 items-center gap-3">
            <ThemedText themeColor="textSecondary">
              {f.isFiltering ? "No challenges match your filters." : "No challenges yet."}
            </ThemedText>
            {f.isFiltering && (
              <Pressable className="rounded-lg border border-blue-600 px-4 py-2" onPress={clearAll}>
                <Text className="font-semibold text-blue-600">Clear filters</Text>
              </Pressable>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <ChallengeCard
            challenge={item}
            status={getStatus(item.id)}
            onPress={() => router.push({ pathname: "/challenge/[id]", params: { id: item.id } })}
          />
        )}
      />

      {/* Floating button that opens the create-challenge form */}
      <Pressable
        className="absolute bottom-6 right-6 h-14 w-14 items-center justify-center rounded-full bg-blue-600"
        onPress={() => router.push("/challenge/new")}
        accessibilityLabel="Create a new challenge"
      >
        <Text className="text-3xl text-white">+</Text>
      </Pressable>

      <FilterPanel
        visible={panelOpen}
        onClose={() => setPanelOpen(false)}
        filters={f.filters}
        categories={f.categories}
        sort={sort}
        onFilterChange={f.setFilter}
        onSortChange={setSort}
        onClear={clearAll}
        resultCount={f.visible.length}
      />
    </Screen>
  );
}