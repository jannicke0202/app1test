// Details screen based on: TDS200 H26 lecture code, sessions 2-12 (app/postDetails/[id].tsx, useLocalSearchParams).
// Sources:
//   - Expo Router, Dynamic routes / useLocalSearchParams: https://docs.expo.dev/router/reference/url-parameters/
//   - React Native, Image: https://reactnative.dev/docs/image

import { deleteChallenge } from "@/api/challengeApi";
import { startChallenge } from "@/api/progressApi";
import ConfirmDialog from "@/components/ConfirmDialog";
import ErrorMessage from "@/components/ErrorMessage";
import LoadingView from "@/components/LoadingView";
import StatusBadge from "@/components/StatusBadge";
import { ThemedText } from "@/components/ThemedText";
import { useAuth } from "@/context/Authcontext";
import { useChallengeDetails } from "@/hooks/useChallengeDetails";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, Text, View } from "react-native";


export default function ChallengeDetails() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const { user } = useAuth();
    const { challenge, progress, isLoading, error, reload } = useChallengeDetails(id);
    const [busy, setBusy] = useState(false);
    const [actionError, setActionError] = useState<string | null>(null);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);

    if (isLoading) return <LoadingView message="Loading challenge..." />;
    if (error) return <ErrorMessage message={error} onRetry={reload} />;
    if (!challenge) return <ErrorMessage message="This challenge no longer exists." />;

    const status = progress?.status ?? "not_started";
    // Only the creator sees edit and delete (the Firestore rules enforce this on the server too)
    const isOwner = user?.uid === challenge.createdBy;

    /** Creates the progress document on first start, then opens the resolve screen. */
    async function handleStartOrContinue() {
        if (!user || !challenge) return;
        setBusy(true);
        setActionError(null);
        try {
            if (status === "not_started") await startChallenge(user.uid, challenge.id);
            router.push({ pathname: "/challenge/[id]/resolve", params: { id: challenge.id } });
        } catch {
            setActionError("Could not start the challenge. Please try again.");
        } finally {
            setBusy(false);
        }
    }

    async function handleDelete() {
        if (!challenge) return;
        setDeleting(true);
        setActionError(null);
        try {
            await deleteChallenge(challenge.id);
            setConfirmOpen(false);
            router.back(); // the list reloads on focus and no longer shows it
        } catch {
            setConfirmOpen(false);
            setActionError("Could not delete the challenge. Check your connection and try again.");
        } finally {
            setDeleting(false);
        }
    }

    return (
        <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
            <View className="flex-row items-start justify-between gap-2">
                <ThemedText type="heading" className="flex-1">
                    {challenge.title}
                </ThemedText>
                <StatusBadge status={status} />
            </View>

            <ThemedText type="caption" themeColor="textSecondary">
                {challenge.category} · {challenge.difficulty} · {challenge.points} pts
            </ThemedText>
            <ThemedText>{challenge.description}</ThemedText>

            <View className="gap-1 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
                <ThemedText type="smallBold">To complete this challenge you must:</ThemedText>
                <ThemedText type="small">• Be within {challenge.radiusMeters} m of the target location</ThemedText>
                <ThemedText type="small">• Take or choose a photo as evidence</ThemedText>
                <ThemedText type="small">• Answer the question correctly</ThemedText>
                <ThemedText type="caption" themeColor="textSecondary" className="mt-2">
                    Target: {challenge.latitude.toFixed(5)}, {challenge.longitude.toFixed(5)}
                </ThemedText>
            </View>

            {actionError && (
                <ThemedText type="error" className="text-center">
                    {actionError}
                </ThemedText>
            )}

            {status === "completed" ? (
                <View className="gap-3 rounded-xl border border-green-600 bg-white p-4 dark:bg-gray-900">
                    <ThemedText type="smallBold" style={{ color: "#15803d" }}>
                        You have completed this challenge.
                    </ThemedText>

                    {progress?.answer ? (
                        <ThemedText type="small" themeColor="textSecondary">
                            Your answer: {progress.answer}
                        </ThemedText>
                    ) : null}

                    {/* The evidence photo that was uploaded to Firebase Storage */}
                    {progress?.photoUrls?.map((url) => (
                        <Image
                            key={url}
                            source={{ uri: url }}
                            style={{ width: "100%", height: 220, borderRadius: 8 }}
                            resizeMode="cover"
                            accessibilityLabel="Your evidence photo"
                        /* onError={(e) => console.warn("Evidence photo failed to load:", url, e.nativeEvent.error)}  */
                        />
                    ))}

                    {progress?.usedMockLocation && (
                        <ThemedText type="caption" themeColor="textSecondary">
                            Location verified using mock location.
                        </ThemedText>
                    )}
                </View>
            ) : (
                <Pressable
                    className={`items-center rounded-lg py-3 ${busy ? "bg-blue-300" : "bg-blue-600"}`}
                    onPress={handleStartOrContinue}
                    disabled={busy}
                >
                    {busy ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <Text className="text-base font-semibold text-white">
                            {status === "in_progress" ? "Continue challenge" : "Start challenge"}
                        </Text>
                    )}
                </Pressable>
            )}
            {isOwner && (
                <View className="flex-row gap-2">
                    <Pressable
                        className="flex-1 items-center rounded-lg border border-blue-600 py-3"
                        onPress={() => router.push({ pathname: "/challenge/[id]/edit", params: { id: challenge.id } })}
                    >
                        <Text className="font-semibold text-blue-600">Edit</Text>
                    </Pressable>
                    <Pressable
                        className="flex-1 items-center rounded-lg border border-red-600 py-3"
                        onPress={() => setConfirmOpen(true)}
                    >
                        <Text className="font-semibold text-red-600">Delete</Text>
                    </Pressable>
                </View>
            )}

            <ConfirmDialog
                visible={confirmOpen}
                title="Delete challenge?"
                message="This removes the challenge for everyone. It cannot be undone."
                confirmLabel="Delete"
                busy={deleting}
                onConfirm={handleDelete}
                onCancel={() => setConfirmOpen(false)}
            />
        </ScrollView>
    );
}