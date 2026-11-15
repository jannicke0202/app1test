// Based on: TDS200 H26 lecture code, sessions 8-9 (app/auth.tsx) and KeyboardAvoidingView from sessions 3-12.
// Sources:
//   - React Native, KeyboardAvoidingView: https://reactnative.dev/docs/keyboardavoidingview
//   - Stack Overflow, "How can I validate an email address in JavaScript?" (EMAIL_REGEX):
//     https://stackoverflow.com/questions/46155/how-can-i-validate-an-email-address-in-javascript

import { getAuthErrorMessage } from "@/api/authApi";
import { ThemedText } from "@/components/ThemedText";
import { useAuth } from "@/context/Authcontext";
import { useState } from "react";
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    Text,
    TextInput,
    View
} from "react-native";

// Source: https://stackoverflow.com/questions/46155/how-can-i-validate-an-email-address-in-javascript
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthScreen() {
    const { signIn, signUp, signInWithGoogle } = useAuth();
    const [mode, setMode] = useState<"login" | "register">("login");
    const [displayName, setDisplayName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const isRegister = mode === "register";

    /** Returns an error message, or null when the input is valid. */
    function validate(): string | null {
        if (isRegister && displayName.trim().length < 2) return "Enter a name (at least 2 characters).";
        if (!EMAIL_REGEX.test(email.trim())) return "Enter a valid email address.";
        if (password.length < 6) return "Password must be at least 6 characters.";
        return null;
    }
    async function handleGoogle() {
        setError(null);
        setSubmitting(true);
        try {
            await signInWithGoogle();
            // Stack.Protected in _layout switches to the tabs by itself
        } catch (e) {
            setError(getAuthErrorMessage(e));
        } finally {
            setSubmitting(false);
        }
    }

    async function handleSubmit() {
        const validationError = validate();
        if (validationError) {
            setError(validationError);
            return;
        }
        setError(null);
        setSubmitting(true);
        try {
            if (isRegister) await signUp(email.trim(), password, displayName.trim());
            else await signIn(email.trim(), password);
            // On success, Stack.Protected in _layout switches to the tabs by itself
        } catch (e) {
            console.error("Auth error: ", e); //show real firebase error code
            setError(getAuthErrorMessage(e));
        } finally {
            setSubmitting(false);
        }
    }

    const inputClass =
        "rounded-lg border border-gray-300 bg-white px-4 py-3 text-base text-black";

    return (
        <KeyboardAvoidingView
            className="flex-1 bg-gray-50"
            behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
            <View className="gap-4 p-6">
                <Text className="text-center text-3xl font-bold">ChallengeResolver</Text>
                <Text className="mb-2 text-center text-gray-500">
                    {isRegister ? "Create an account" : "Log in to continue"}
                </Text>

                {isRegister && (
                    <TextInput
                        className={inputClass}
                        placeholder="Name"
                        value={displayName}
                        onChangeText={setDisplayName}
                    />
                )}
                <TextInput
                    className={inputClass}
                    placeholder="Email"
                    autoCapitalize="none"
                    keyboardType="email-address"
                    value={email}
                    onChangeText={setEmail}
                />
                <TextInput
                    className={inputClass}
                    placeholder="Password"
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                    onSubmitEditing={handleSubmit}
                />

                {error && <Text className="text-center text-red-600">{error}</Text>}

                <Pressable
                    className={`items-center rounded-lg py-3 ${submitting ? "bg-blue-300" : "bg-blue-600"}`}
                    onPress={handleSubmit}
                    disabled={submitting}
                >
                    {submitting ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <Text className="text-base font-semibold text-white">
                            {isRegister ? "Register" : "Log in"}
                        </Text>
                    )}
                </Pressable>

                <Pressable
                    onPress={() => {
                        setMode(isRegister ? "login" : "register");
                        setError(null);
                    }}
                >{Platform.OS === "web" && (
                    <Pressable
                        className="items-center rounded-lg border border-gray-300 bg-white py-3 dark:border-gray-600 dark:bg-gray-900"
                        onPress={handleGoogle}
                        disabled={submitting}
                    >
                        <ThemedText type="smallBold">Continue with Google</ThemedText>
                    </Pressable>
                )}
                    <Text className="text-center text-blue-600">
                        {isRegister ? "Already have an account? Log in" : "No account? Register"}
                    </Text>
                </Pressable>
            </View>
        </KeyboardAvoidingView>
    );
}