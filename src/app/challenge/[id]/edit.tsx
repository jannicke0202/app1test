// Edit screen. Firestore update pattern from TDS200 H26 lecture code, session 5 (firestore-crud).
//   - Expo Router, useLocalSearchParams: https://docs.expo.dev/router/reference/url-parameters/

import { updateChallenge } from "@/api/challengeApi";
import ChallengeForm from "@/components/ChallengeForm";
import ErrorMessage from "@/components/ErrorMessage";
import LoadingView from "@/components/LoadingView";
import { useAuth } from "@/context/Authcontext";
import { useChallengeDetails } from "@/hooks/useChallengeDetails";
import { challengeToFormValues } from "@/lib/validation";
import { useLocalSearchParams, useRouter } from "expo-router";

export default function EditChallengeScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const { user } = useAuth();
    const { challenge, isLoading, error, reload } = useChallengeDetails(id);

    if (isLoading) return <LoadingView message="Loading challenge..." />;
    if (error) return <ErrorMessage message={error} onRetry={reload} />;
    if (!challenge) return <ErrorMessage message="This challenge no longer exists." />;
    // Client-side authorization; the Firestore rules enforce the same check on the server
    if (challenge.createdBy !== user?.uid) {
        return <ErrorMessage message="You can only edit challenges you created." />;
    }

    return (
        <ChallengeForm
            initialValues={challengeToFormValues(challenge)}
            submitLabel="Save changes"
            onSubmit={async (input) => {
                await updateChallenge(challenge.id, input);
                router.back(); // the details screen reloads itself on focus
            }}
        />
    );
}