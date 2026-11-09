import { completeChallenge } from "@/api/progressApi";
import { uploadEvidencePhoto } from "@/api/storageApi";
import { useAuth } from "@/context/Authcontext";
import { useMockLocation } from "@/context/mockLocationContext";
import { isAnswerCorrect } from "@/lib/answer";
import { FirebaseError } from "firebase/app";
import { useEffect, useState } from "react";
import { useChallengeDetails } from "./useChallengeDetails";
import { useLocationVerification } from "./useLocationVerification";

function toMessage(e: unknown): string {
    if (e instanceof Error && e.message === "already-completed") {
        return "You have already completed this challenge.";
    }
    if (e instanceof FirebaseError) {
        if (e.code === "storage/unauthorized") return "Photo upload was denied by the storage rules.";
        if (e.code === "permission-denied") return "Saving was denied by the database rules.";
        if (e.code.startsWith("storage/")) return "Photo upload failed. Check your connection and try again.";
        if (e.code === "unavailable") return "Can't reach the server. Check your connection and try again.";
    }
    return "Could not complete the challenge. Please try again.";
}

export function useResolveChallenge(id: string) {
    const { user } = useAuth();
    const { challenge, progress, isLoading, error, reload } = useChallengeDetails(id);
    const location = useLocationVerification(challenge);
    const { enabled, selectedId } = useMockLocation();
    const { reset: resetLocation } = location;

    const [photoUri, setPhotoUri] = useState<string | null>(null);
    const [answer, setAnswer] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [justCompleted, setJustCompleted] = useState(false);

    // A previous check is meaningless once the mock mode or position changes
    useEffect(() => {
        resetLocation();
    }, [enabled, selectedId, resetLocation]);

    const locationOk = location.status === "verified";
    const photoOk = photoUri !== null;
    const answerOk = answer.trim().length > 0;
    /** The challenge can only be submitted when all three requirements are met. */
    const canSubmit = locationOk && photoOk && answerOk && !submitting;
    const isCompleted = justCompleted || progress?.status === "completed";

    async function submit() {
        if (!user || !challenge || !photoUri || !canSubmit) return;
        setSubmitError(null);

        // Check the answer BEFORE uploading, so wrong answers never waste an upload
        if (!isAnswerCorrect(answer, challenge.correctAnswer)) {
            setSubmitError("That is not the right answer. Read the question again and try once more.");
            return;
        }

        setSubmitting(true);
        try {
            const photoUrl = await uploadEvidencePhoto(user.uid, challenge.id, photoUri);
            await completeChallenge(user.uid, challenge.id, {
                answer: answer.trim(),
                photoUrls: [photoUrl],
                usedMockLocation: location.source === "mock",
                points: challenge.points,
            });
            setJustCompleted(true);
        } catch (e) {
            setSubmitError(toMessage(e));
        } finally {
            setSubmitting(false);
        }
    }

    return {
        challenge, isLoading, error, reload,
        location, locationOk,
        photoUri, setPhotoUri, photoOk,
        answer, setAnswer, answerOk,
        canSubmit, submitting, submitError, submit,
        isCompleted, justCompleted,
    };
}