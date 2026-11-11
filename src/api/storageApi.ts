import { PickedPhoto } from "@/constants/types";
import { auth, storage } from "@/lib/firebase";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { Platform } from "react-native";

// Give up after 15 s instead of Firebase's default 10 minutes, so the UI can show an error
storage.maxUploadRetryTime = 15000;

/**
 * Uploads one evidence photo and returns its download URL.
 * Web: normal Firebase SDK upload with a browser Blob.
 * Native: React Native's Blob cannot be built from raw bytes ("Creating blobs from
 * 'ArrayBuffer'... not supported"), so Firebase's SDK upload fails there. Instead the
 * local file is sent directly to the Storage REST API, authenticated with the user's ID token.
 */
export async function uploadEvidencePhoto(
    uid: string,
    challengeId: string,
    photo: PickedPhoto
): Promise<string> {
    const contentType = photo.mimeType?.startsWith("image/") ? photo.mimeType : "image/jpeg";
    const path = `evidence/${uid}/${challengeId}/${Date.now()}.jpg`;


    if (Platform.OS === "web") {
        const blob = await (await fetch(photo.uri)).blob();
        const storageRef = ref(storage, path);
        await uploadBytes(storageRef, blob, { contentType });
        return getDownloadURL(storageRef);
    }
    return uploadFromNative(photo.uri, path, contentType);
}

async function uploadFromNative(uri: string, path: string, contentType: string): Promise<string> {
    // Dynamically import the modules so they are not included in the web bundle
    const { File } = await import("expo-file-system");
    const { fetch: expoFetch } = await import("expo/fetch");

    const user = auth.currentUser;
    if (!user) throw new Error("not signed in");
    const token = await user.getIdToken();
    const bucket = (storage.app.options.storageBucket as string).replace(/^gs:\/\//, "");

    const response = await expoFetch(`https://firebasestorage.googleapis.com/v0/b/${bucket}/o?name=${encodeURIComponent(path)}`,
        {
            method: "POST",
            headers: {
                "Authorization": `Firebase ${token}`, "Content-Type": contentType
            },
            body: new File(uri), //streamed from disk, no blob involved
        }
    );

    if (!response.ok) {
        throw new Error(`Upload failed: ${response.status} ${response.statusText}`);
    }

    const meta = (await response.json()) as { name: string; size?: string; downloadTokens?: string };

    //Verify the response contains the expected fields
    if (Number(meta.size ?? 0) < 1024) throw new Error(`Upload empty or too small:`);

    return 'https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(meta.name)}?alt=media&token=${meta.downloadTokens}';
}