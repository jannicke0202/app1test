// Modal pattern based on: TDS200 H26 lecture code, session 4 (components/CommentModal.tsx / PostForm.tsx).
// Sources:
//   - React Native, Modal (transparent, onRequestClose, statusBarTranslucent): https://reactnative.dev/docs/modal
//   - Expo, react-native-safe-area-context (useSafeAreaInsets): https://docs.expo.dev/versions/v57.0.0/sdk/safe-area-context/

import ChipRow from "@/components/ChipRow";
import { ThemedText } from "@/components/ThemedText";
import { Filters, SortKey } from "@/lib/challengeFilters";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const STATUS_OPTIONS = [
    { value: "all", label: "All" },
    { value: "not_started", label: "Not started" },
    { value: "in_progress", label: "In progress" },
    { value: "completed", label: "Completed" },
] as const;

const DIFFICULTY_OPTIONS = [
    { value: "all", label: "All" },
    { value: "easy", label: "Easy" },
    { value: "medium", label: "Medium" },
    { value: "hard", label: "Hard" },
] as const;

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
    { value: "newest", label: "Newest" },
    { value: "points", label: "Most points" },
    { value: "difficulty", label: "Easiest first" },
    { value: "distance", label: "Nearest" },
];

interface Props {
    visible: boolean;
    onClose: () => void;
    filters: Filters;
    categories: string[];
    sort: SortKey;
    onFilterChange: <K extends keyof Filters>(key: K, value: Filters[K]) => void;
    onSortChange: (sort: SortKey) => void;
    onClear: () => void;
    resultCount: number;
}

export default function FilterPanel(p: Props) {
    const insets = useSafeAreaInsets();

    return (
        <Modal visible={p.visible} transparent animationType="fade" onRequestClose={p.onClose} statusBarTranslucent>
            <View style={{ flex: 1, flexDirection: "row" }}>
                {/* Dimmed area on the left: tapping it closes the panel */}
                <Pressable
                    style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.4)" }}
                    onPress={p.onClose}
                    accessibilityLabel="Close filters"
                />

                <View
                    className="bg-white dark:bg-gray-900"
                    style={{ width: "85%", maxWidth: 380, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 8 }}
                >
                    <View className="flex-row items-center justify-between px-4 pb-2">
                        <ThemedText type="cardTitle">Filters</ThemedText>
                        <Pressable onPress={p.onClose} accessibilityLabel="Close filters">
                            <ThemedText type="cardTitle">✕</ThemedText>
                        </Pressable>
                    </View>

                    <ScrollView contentContainerStyle={{ padding: 16, gap: 20 }}>
                        <ChipRow label="Status" options={[...STATUS_OPTIONS]} value={p.filters.status}
                            onChange={(v) => p.onFilterChange("status", v)} />
                        <ChipRow label="Difficulty" options={[...DIFFICULTY_OPTIONS]} value={p.filters.difficulty}
                            onChange={(v) => p.onFilterChange("difficulty", v)} />
                        <ChipRow label="Category"
                            options={[{ value: "all", label: "All" }, ...p.categories.map((c) => ({ value: c, label: c }))]}
                            value={p.filters.category} onChange={(v) => p.onFilterChange("category", v)} />
                        <ChipRow label="Sort by" options={SORT_OPTIONS} value={p.sort} onChange={p.onSortChange} />
                    </ScrollView>

                    <View className="flex-row gap-2 px-4 pt-2">
                        <Pressable className="flex-1 items-center rounded-lg border border-gray-300 py-3 dark:border-gray-600" onPress={p.onClear}>
                            <ThemedText type="smallBold">Clear all</ThemedText>
                        </Pressable>
                        <Pressable className="flex-1 items-center rounded-lg bg-blue-600 py-3" onPress={p.onClose}>
                            <Text className="font-semibold text-white">Show {p.resultCount}</Text>
                        </Pressable>
                    </View>
                </View>
            </View>
        </Modal>
    );
}