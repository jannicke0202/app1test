// Own reusable component.
// Sources:
//   - TypeScript, Generics (<T extends string>): https://www.typescriptlang.org/docs/handbook/2/generics.html
//   - NativeWind className styling, see TDS200 lecture session 10: https://www.nativewind.dev/

import { ThemedText } from "@/components/ThemedText";
import { Pressable, Text, View } from "react-native";

interface Option<T extends string> {
    value: T;
    label: string;
}

interface Props<T extends string> {
    label: string;
    options: Option<T>[];
    value: T;
    onChange: (value: T) => void;
}

export default function ChipRow<T extends string>({ label, options, value, onChange }: Props<T>) {
    return (
        <View className="gap-2">
            <ThemedText type="smallBold">{label}</ThemedText>
            <View className="flex-row flex-wrap gap-2">
                {options.map((o) => {
                    const selected = o.value === value;
                    return (
                        <Pressable
                            key={o.value}
                            onPress={() => onChange(o.value)}
                            className={`rounded-full border px-3 py-1 ${selected
                                ? "border-blue-600 bg-blue-600"
                                : "border-gray-300 bg-white dark:border-gray-600 dark:bg-gray-900"
                                }`}
                        >
                            {selected ? (
                                <Text className="text-sm font-semibold text-white">{o.label}</Text>
                            ) : (
                                <ThemedText type="small">{o.label}</ThemedText>
                            )}
                        </Pressable>
                    );
                })}
            </View>
        </View>
    );
}