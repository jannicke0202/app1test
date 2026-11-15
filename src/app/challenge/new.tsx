// Create screen. Firestore create pattern from TDS200 H26 lecture code, session 5 (firestore-crud).
//   - Expo Router, Navigation: https://docs.expo.dev/router/basics/navigation/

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