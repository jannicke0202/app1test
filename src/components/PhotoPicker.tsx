import { ThemedText } from "@/components/ThemedText";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Image, Platform, Pressable, Text, View } from "react-native";

interface Props {
    uri: string | null;
    onChange: (uri: string | null) => void;
}

export default function PhotoPicker({ uri, onChange }: Props) {
    const [message, setMessage] = useState<string | null>(null);

    async function takePhoto() {
        setMessage(null);
        try {
            const permission = await ImagePicker.requestCameraPermissionsAsync();
            if (!permission.granted) {
                setMessage("Camera permission denied. Choose a photo from your library instead.");
                return;
            }
            const result = await ImagePicker.launchCameraAsync({ quality: 0.7 });
            if (!result.canceled) onChange(result.assets[0].uri);
        } catch {
            setMessage("Could not open the camera. Try choosing a photo instead.");
        }
    }

    async function pickPhoto() {
        setMessage(null);
        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ["images"],
                quality: 0.7, // compress to keep uploads small
            });
            if (!result.canceled) onChange(result.assets[0].uri);
        } catch {
            setMessage("Could not open your photo library.");
        }
    }

    const buttonClass = "flex-1 items-center rounded-lg border border-blue-600 py-2";

    return (
        <View className="gap-3">
            {uri && (
                <Image source={{ uri }} style={{ width: "100%", height: 200, borderRadius: 8 }} resizeMode="cover" />
            )}
            <View className="flex-row gap-2">
                {Platform.OS !== "web" && (
                    <Pressable className={buttonClass} onPress={takePhoto}>
                        <Text className="font-semibold text-blue-600">{uri ? "Retake" : "Take photo"}</Text>
                    </Pressable>
                )}
                <Pressable className={buttonClass} onPress={pickPhoto}>
                    <Text className="font-semibold text-blue-600">{uri ? "Choose another" : "Choose photo"}</Text>
                </Pressable>
            </View>
            {message && <ThemedText type="error">{message}</ThemedText>}
        </View>
    );
}