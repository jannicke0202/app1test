// Reusable input. Form pattern from TDS200 H26 lecture code, session 4.
//   - React Native, TextInput: https://reactnative.dev/docs/textinput

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/use-theme";
import { TextInput, TextInputProps, View } from "react-native";

interface Props extends TextInputProps {
    label: string;
    error?: string;
}

export default function FormField({ label, error, ...inputProps }: Props) {
    const theme = useTheme();
    return (
        <View className="gap-1">
            <ThemedText type="smallBold">{label}</ThemedText>
            <TextInput
                placeholderTextColor={theme.textSecondary}
                className={`rounded-lg border bg-white px-4 py-3 text-base text-black dark:bg-gray-800 dark:text-white ${error ? "border-red-500" : "border-gray-300 dark:border-gray-600"
                    }`}
                {...inputProps}
            />
            {error && <ThemedText type="error">{error}</ThemedText>}
        </View>
    );
}