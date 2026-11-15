// Resolve screen. Dynamic route pattern from TDS200 H26 lecture code, sessions 2-12.
// Logic lives in hooks/useResolveChallenge.ts (see sources there).
//   - Expo Router, useLocalSearchParams: https://docs.expo.dev/router/reference/url-parameters/

import ErrorMessage from "@/components/ErrorMessage";
import FormField from "@/components/FormField";
import LoadingView from "@/components/LoadingView";
import MockLocationPanel from "@/components/MockLocationPanel";
import PhotoPicker from "@/components/PhotoPicker";
import RequirementCard from "@/components/RequirementCard";
import { ThemedText } from "@/components/ThemedText";
import { useResolveChallenge } from "@/hooks/useResolveChallenge";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";

export default function ResolveScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const r = useResolveChallenge(id);
    const { challenge, location } = r;

    if (r.isLoading) return <LoadingView message="Loading challenge..." />;
    if (r.error) return <ErrorMessage message={r.error} onRetry={r.reload} />;
    if (!challenge) return <ErrorMessage message="This challenge no longer exists." />;

    if (r.isCompleted) {
        return (
            <View className="flex-1 items-center justify-center gap-4 p-6">
                <ThemedText type="heading">Challenge completed!</ThemedText>
                <ThemedText themeColor="textSecondary" className="text-center">
                    {r.justCompleted
                        ? `You earned ${challenge.points} points.`
                        : "You have already completed this challenge."}
                </ThemedText>
                <Pressable className="rounded-lg bg-blue-600 px-6 py-3" onPress={() => router.replace("/")}>
                    <Text className="font-semibold text-white">Back to challenges</Text>
                </Pressable>
            </View>
        );
    }

    // Tells the user exactly what is still missing instead of a silently disabled button
    const missing = [
        !r.locationOk && "verify location",
        !r.photoOk && "add a photo",
        !r.answerOk && "answer the question",
    ].filter(Boolean);

    return (
        <ScrollView contentContainerStyle={{ padding: 16, gap: 14 }} keyboardShouldPersistTaps="handled">
            <ThemedText type="heading">{challenge.title}</ThemedText>

            <RequirementCard title="1. Verify your location" done={r.locationOk}>
                <ThemedText type="small" themeColor="textSecondary">
                    Be within {challenge.radiusMeters} m of the target location.
                </ThemedText>
                <MockLocationPanel />
                <Pressable
                    className={`items-center rounded-lg py-3 ${location.status === "checking" ? "bg-blue-300" : "bg-blue-600"}`}
                    onPress={location.verify}
                    disabled={location.status === "checking"}
                >
                    {location.status === "checking" ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <Text className="font-semibold text-white">Verify my location</Text>
                    )}
                </Pressable>
                {location.message && (
                    <ThemedText
                        type={location.status === "verified" ? "small" : "error"}
                        style={location.status === "verified" ? { color: "#16a34a" } : undefined}
                    >
                        {location.message}
                        {location.source ? ` (${location.source === "mock" ? "simulated" : "GPS"})` : ""}
                    </ThemedText>
                )}
            </RequirementCard>

            <RequirementCard title="2. Add photo evidence" done={r.photoOk}>
                <PhotoPicker photo={r.photo} onChange={r.setPhoto} />
            </RequirementCard>

            <RequirementCard title="3. Answer the question" done={r.answerOk}>
                <ThemedText>{challenge.question}</ThemedText>
                <FormField
                    label="Your answer"
                    value={r.answer}
                    onChangeText={r.setAnswer}
                    autoCapitalize="none"
                />
            </RequirementCard>

            {r.submitError && (
                <ThemedText type="error" className="text-center">{r.submitError}</ThemedText>
            )}
            {missing.length > 0 && (
                <ThemedText type="caption" themeColor="textSecondary" className="text-center">
                    Still needed: {missing.join(", ")}
                </ThemedText>
            )}

            <Pressable
                className={`items-center rounded-lg py-3 ${r.canSubmit ? "bg-green-600" : "bg-gray-400"}`}
                onPress={r.submit}
                disabled={!r.canSubmit}
            >
                {r.submitting ? (
                    <ActivityIndicator color="white" />
                ) : (
                    <Text className="text-base font-semibold text-white">Complete challenge</Text>
                )}
            </Pressable>
        </ScrollView>
    );
}