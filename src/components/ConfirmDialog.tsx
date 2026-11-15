// Modal pattern based on: TDS200 H26 lecture code, session 4 (components/CommentModal.tsx).
// Sources:
//   - React Native, Modal: https://reactnative.dev/docs/modal
//   - React Native, ActivityIndicator: https://reactnative.dev/docs/activityindicator

import { ThemedText } from "@/components/ThemedText";
import { ActivityIndicator, Modal, Pressable, Text, View } from "react-native";

interface Props {
    visible: boolean;
    title: string;
    message: string;
    confirmLabel: string;
    busy?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

export default function ConfirmDialog({ visible, title, message, confirmLabel, busy, onConfirm, onCancel }: Props) {
    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
            <View className="flex-1 items-center justify-center p-6" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
                <View className="w-full max-w-sm gap-4 rounded-xl bg-white p-5 dark:bg-gray-900">
                    <ThemedText type="cardTitle">{title}</ThemedText>
                    <ThemedText themeColor="textSecondary">{message}</ThemedText>
                    <View className="flex-row gap-2">
                        <Pressable
                            className="flex-1 items-center rounded-lg border border-gray-300 py-3 dark:border-gray-600"
                            onPress={onCancel}
                            disabled={busy}
                        >
                            <ThemedText type="smallBold">Cancel</ThemedText>
                        </Pressable>
                        <Pressable
                            className={`flex-1 items-center rounded-lg py-3 ${busy ? "bg-red-300" : "bg-red-600"}`}
                            onPress={onConfirm}
                            disabled={busy}
                        >
                            {busy ? <ActivityIndicator color="white" /> : <Text className="font-semibold text-white">{confirmLabel}</Text>}
                        </Pressable>
                    </View>
                </View>
            </View>
        </Modal>
    );
}