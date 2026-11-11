import { createChallenge } from "@/api/challengeApi";
import ChallengeForm from "@/components/ChallengeForm";
import { useAuth } from "@/context/Authcontext";
import { useRouter } from "expo-router";

export default function NewChallengeScreen() {
    const router = useRouter();
    const { user } = useAuth();

    return (
        <ChallengeForm
            submitLabel="Create challenge"
            onSubmit={async (input) => {
                if (!user) throw new Error("not-signed-in");
                await createChallenge(input, user.uid);
                router.back(); // the overview reloads itself when it regains focus
            }}
        />
    );
}