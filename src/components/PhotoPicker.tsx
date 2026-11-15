// Based on: TDS200 H26 lecture code, sessions 6-7 (components/ImageSelector.tsx): expo-image-picker library flow.
// Sources:
//   - Expo ImagePicker (requestCameraPermissionsAsync, launchCameraAsync, launchImageLibraryAsync,
//     mediaTypes, quality): https://docs.expo.dev/versions/v57.0.0/sdk/imagepicker/
//   - React Native, Image (resizeMode): https://reactnative.dev/docs/image

import { ThemedText } from "@/components/ThemedText";
import { PickedPhoto } from "@/constants/types";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Image, Platform, Pressable, Text, View } from "react-native";

interface Props {
    photo: PickedPhoto | null;
    onChange: (photo: PickedPhoto | null) => void;
}

/** Converts the picker's result into our own small type. */
function toPickedPhoto(asset: ImagePicker.ImagePickerAsset): PickedPhoto {
    return { uri: asset.uri, mimeType: asset.mimeType };
}

export default function PhotoPicker({ photo, onChange }: Props) {
    const [message, setMessage] = useState<string | null>(null);

    async function takePhoto() {
        setMessage(null);
        try {
            // Source: https://docs.expo.dev/versions/v57.0.0/sdk/imagepicker/
            const permission = await ImagePicker.requestCameraPermissionsAsync();
            if (!permission.granted) {
                setMessage("Camera permission denied. Choose a photo from your library instead.");
                return;
            }
            const result = await ImagePicker.launchCameraAsync({ quality: 0.7 });
            if (!result.canceled) onChange(toPickedPhoto(result.assets[0]));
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
            if (!result.canceled) onChange(toPickedPhoto(result.assets[0]));
        } catch {
            setMessage("Could not open your photo library.");
        }
    }

    const buttonClass = "flex-1 items-center rounded-lg border border-blue-600 py-2";

    return (
        <View className="gap-3">
            {photo && (
                <Image source={{ uri: photo.uri }} style={{ width: "100%", height: 200, borderRadius: 8 }} resizeMode="cover" />
            )}
            <View className="flex-row gap-2">
                {Platform.OS !== "web" && (
                    <Pressable className={buttonClass} onPress={takePhoto}>
                        <Text className="font-semibold text-blue-600">{photo ? "Retake" : "Take photo"}</Text>
                    </Pressable>
                )}
                <Pressable className={buttonClass} onPress={pickPhoto}>
                    <Text className="font-semibold text-blue-600">{photo ? "Choose another" : "Choose photo"}</Text>
                </Pressable>
            </View>
            {message && <ThemedText type="error">{message}</ThemedText>}
        </View>
    );
}