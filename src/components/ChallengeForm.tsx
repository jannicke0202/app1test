// Form structure based on: TDS200 H26 lecture code, session 4 (forms) and session 5 (components/PostForm.tsx).
// Sources:
//   - Expo Location ("Use my current location"): https://docs.expo.dev/versions/v57.0.0/sdk/location/
//   - React Native, ScrollView (keyboardShouldPersistTaps): https://reactnative.dev/docs/scrollview
//   - React Native, TextInput keyboardType: https://reactnative.dev/docs/textinput#keyboardtype

import FormField from "@/components/FormField";
import { ThemedText } from "@/components/ThemedText";
import { ChallengeInput, Difficulty } from "@/constants/types";
import { ChallengeFormValues, FormErrors, validateChallengeForm } from "@/lib/validation";
import * as Location from "expo-location";
import { FirebaseError } from "firebase/app";
import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";

const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];

export const EMPTY_FORM: ChallengeFormValues = {
    title: "", description: "", question: "", correctAnswer: "", category: "",
    difficulty: "easy", latitude: "", longitude: "", radiusMeters: "100", points: "10",
};

interface Props {
    initialValues?: ChallengeFormValues;
    submitLabel: string;
    /** Saves the validated input. Throw to show an error; resolve to finish. */
    onSubmit: (input: ChallengeInput) => Promise<void>;
}

export default function ChallengeForm({ initialValues = EMPTY_FORM, submitLabel, onSubmit }: Props) {
    const [values, setValues] = useState<ChallengeFormValues>(initialValues);
    const [errors, setErrors] = useState<FormErrors>({});
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [locationMessage, setLocationMessage] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    /** Updates one field and clears that field's error. */
    const set = (key: keyof ChallengeFormValues) => (text: string) => {
        setValues((prev) => ({ ...prev, [key]: text }));
        setErrors((prev) => ({ ...prev, [key]: undefined }));
    };

    /** Fills latitude/longitude from the device, handling denied permission. */
    async function fillCurrentLocation() {
        setLocationMessage(null);
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== "granted") {
                setLocationMessage("Location permission denied. Enter the coordinates manually.");
                return;
            }
            const pos = await Location.getCurrentPositionAsync({});
            setValues((prev) => ({
                ...prev,
                latitude: pos.coords.latitude.toFixed(6),
                longitude: pos.coords.longitude.toFixed(6),
            }));
            setErrors((prev) => ({ ...prev, latitude: undefined, longitude: undefined }));
        } catch {
            setLocationMessage("Could not get your location. Enter the coordinates manually.");
        }
    }

    async function handleSubmit() {
        const { errors: found, input } = validateChallengeForm(values);
        setErrors(found);
        if (!input) return;

        setSubmitting(true);
        setSubmitError(null);
        try {
            await onSubmit(input);
        } catch (e) {
            setSubmitError(
                e instanceof FirebaseError && e.code === "permission-denied"
                    ? "You don't have permission to save this challenge."
                    : "Could not save the challenge. Check your connection and try again."
            );
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <ScrollView contentContainerStyle={{ padding: 16, gap: 14 }} keyboardShouldPersistTaps="handled">
            <FormField label="Title" value={values.title} onChangeText={set("title")} error={errors.title} />
            <FormField label="Description" value={values.description} onChangeText={set("description")} error={errors.description} multiline />
            <FormField label="Question" value={values.question} onChangeText={set("question")} error={errors.question} />
            <FormField label="Correct answer" value={values.correctAnswer} onChangeText={set("correctAnswer")} error={errors.correctAnswer} autoCapitalize="none" />
            <FormField label="Category" value={values.category} onChangeText={set("category")} error={errors.category} placeholder="Landmark, Photo, Sign..." />

            <View className="gap-1">
                <ThemedText type="smallBold">Difficulty</ThemedText>
                <View className="flex-row gap-2">
                    {DIFFICULTIES.map((d) => {
                        const selected = values.difficulty === d;
                        return (
                            <Pressable
                                key={d}
                                onPress={() => setValues((prev) => ({ ...prev, difficulty: d }))}
                                className={`flex-1 items-center rounded-lg border py-2 ${selected
                                    ? "border-blue-600 bg-blue-600"
                                    : "border-gray-300 bg-white dark:border-gray-600 dark:bg-gray-900"
                                    }`}
                            >
                                {selected ? (
                                    <Text className="font-semibold text-white">{d}</Text>
                                ) : (
                                    <ThemedText type="small">{d}</ThemedText>
                                )}
                            </Pressable>
                        );
                    })}
                </View>
            </View>

            <FormField label="Latitude" value={values.latitude} onChangeText={set("latitude")} error={errors.latitude} keyboardType="decimal-pad" />
            <FormField label="Longitude" value={values.longitude} onChangeText={set("longitude")} error={errors.longitude} keyboardType="decimal-pad" />
            <Pressable className="items-center rounded-lg border border-blue-600 py-2" onPress={fillCurrentLocation}>
                <Text className="font-semibold text-blue-600">Use my current location</Text>
            </Pressable>
            {locationMessage && <ThemedText type="error">{locationMessage}</ThemedText>}

            <FormField label="Completion radius (meters)" value={values.radiusMeters} onChangeText={set("radiusMeters")} error={errors.radiusMeters} keyboardType="number-pad" />
            <FormField label="Points" value={values.points} onChangeText={set("points")} error={errors.points} keyboardType="number-pad" />

            {submitError && <ThemedText type="error" className="text-center">{submitError}</ThemedText>}

            <Pressable
                className={`items-center rounded-lg py-3 ${submitting ? "bg-blue-300" : "bg-blue-600"}`}
                onPress={handleSubmit}
                disabled={submitting}
            >
                {submitting ? (
                    <ActivityIndicator color="white" />
                ) : (
                    <Text className="text-base font-semibold text-white">{submitLabel}</Text>
                )}
            </Pressable>
        </ScrollView>
    );
}