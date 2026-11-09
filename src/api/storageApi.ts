import { storage } from "@/lib/firebase";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";

/**
 * Uploads one evidence photo and returns its download URL.
 * fetch(uri).blob() works for both web blob: URLs and native file: URIs.
 */
export async function uploadEvidencePhoto(
    uid: string,
    challengeId: string,
    uri: string
): Promise<string> {
    const response = await fetch(uri);
    const blob = await response.blob();
    const storageRef = ref(storage, `evidence/${uid}/${challengeId}/${Date.now()}.jpg`);
    await uploadBytes(storageRef, blob, { contentType: blob.type || "image/jpeg" });
    return getDownloadURL(storageRef);
}