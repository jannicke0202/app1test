// Own component: dropdown of predefined mock locations (Primary requirement 4).
// Sources:
//   - React Native, Switch: https://reactnative.dev/docs/switch

import { ThemedText } from "@/components/ThemedText";
import { MOCK_LOCATION_OPTIONS } from "@/constants/mockLocations";
import { useMockLocation } from "@/context/mockLocationContext";
import { useState } from "react";
import { Pressable, Switch, View } from "react-native";

export default function MockLocationPanel() {
    const { enabled, selectedId, setEnabled, setSelectedId } = useMockLocation();
    const [open, setOpen] = useState(false);
    const selected = MOCK_LOCATION_OPTIONS.find((o) => o.id === selectedId)!;

    return (
        <View className="gap-2 rounded-lg bg-gray-100 p-3 dark:bg-gray-800">
            <View className="flex-row items-center justify-between">
                <ThemedText type="small">Mock location (for testing)</ThemedText>
                <Switch value={enabled} onValueChange={setEnabled} />
            </View>

            {enabled && (
                <View className="gap-1">
                    <Pressable
                        onPress={() => setOpen((o) => !o)}
                        className="flex-row items-center justify-between rounded-lg border border-gray-300 bg-white px-4 py-3 dark:border-gray-600 dark:bg-gray-900"
                    >
                        <ThemedText type="small">{selected.label}</ThemedText>
                        <ThemedText type="small" themeColor="textSecondary">{open ? "▲" : "▼"}</ThemedText>
                    </Pressable>

                    {open &&
                        MOCK_LOCATION_OPTIONS.map((option) => (
                            <Pressable
                                key={option.id}
                                onPress={() => {
                                    setSelectedId(option.id);
                                    setOpen(false);
                                }}
                                className="rounded-lg border border-gray-300 bg-white px-4 py-3 dark:border-gray-600 dark:bg-gray-900"
                            >
                                <ThemedText type="small">{option.label}</ThemedText>
                            </Pressable>
                        ))}
                </View>
            )}
        </View>
    );
}