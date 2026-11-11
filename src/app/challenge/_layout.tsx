import { Stack } from "expo-router";

// All challenge screens share one stack with a visible header and back button
export default function ChallengeLayout() {
    return (
        <Stack>
            <Stack.Screen name="[id]/index" options={{ title: "Challenge" }} />
            <Stack.Screen name="[id]/resolve" options={{ title: "Resolve challenge" }} />
            <Stack.Screen name="new" options={{ title: "New challenge" }} />
            <Stack.Screen name="[id]/edit" options={{ title: "Edit challenge" }} />
        </Stack>
    );
}