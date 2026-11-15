// Web branch based on: TDS200 H26 lecture code, sessions 7-12 (api/imageApi.ts):
//   fetch(uri) -> blob -> uploadBytes -> getDownloadURL, with the user id in the storage path.
// Native branch written by me after the SDK upload failed on React Native.
// Sources:
//   - Firebase, Upload files on Web: https://firebase.google.com/docs/storage/web/upload-files
//   - Firebase, Download files (getDownloadURL): https://firebase.google.com/docs/storage/web/download-files
//   - Firebase, FirebaseStorage.maxUploadRetryTime: https://firebase.google.com/docs/reference/js/storage.firebasestorage
//   - firebase-js-sdk issue #8648 ("Creating blobs from 'ArrayBuffer'... not supported" on RN):
//     https://github.com/firebase/firebase-js-sdk/issues/8648
//   - Stack Overflow answer, upload to Firebase Storage via REST with "Authorization: Firebase <token>":
//     https://stackoverflow.com/a/37692252
//   - Cloud Storage for Firebase REST reference: https://firebase.google.com/docs/reference/rest/storage/rest
//   - Expo FileSystem, "Uploading files using expo/fetch" (File as fetch body): https://docs.expo.dev/versions/v57.0.0/sdk/filesystem/
//   - Expo, expo/fetch API: https://docs.expo.dev/versions/v57.0.0/sdk/expo/
//   - Firebase, User.getIdToken(): https://firebase.google.com/docs/reference/js/auth.user#usergetidtoken

import { PickedPhoto } from "@/constants/types";
import { auth, storage } from "@/lib/firebase";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { Platform } from "react-native";

// Give up after 15 s instead of Firebase's default 10 minutes, so the UI can show an error
// Source: https://firebase.google.com/docs/reference/js/storage.firebasestorage (maxUploadRetryTime)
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


    // Web upload based on TDS200 lecture api/imageApi.ts (sessions 7-12)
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

    // Source (REST endpoint + "Firebase <token>" header): https://stackoverflow.com/a/37692252
    // Source (File as fetch body): https://docs.expo.dev/versions/v57.0.0/sdk/filesystem/ "Uploading files using expo/fetch"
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

    return getDownloadURL(ref(storage, meta.name));
}