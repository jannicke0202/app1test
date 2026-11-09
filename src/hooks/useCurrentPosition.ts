import { LatLng } from "@/lib/geo";
import * as Location from "expo-location";
import { useEffect, useState } from "react";

/** Reads the device position once. Permission denial is reported, never thrown. */
export function useCurrentPosition(enabled = true) {
    const [position, setPosition] = useState<LatLng | null>(null);
    const [denied, setDenied] = useState(false);

    useEffect(() => {
        if (!enabled) return;
        let cancelled = false; // avoid setting state after the screen is gone
        (async () => {
            try {
                const { status } = await Location.requestForegroundPermissionsAsync();
                if (status !== "granted") {
                    if (!cancelled) setDenied(true);
                    return;
                }
                const pos = await Location.getCurrentPositionAsync({});
                if (!cancelled) setPosition({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
            } catch {
                // GPS unavailable: the map still works, just without the "you are here" marker
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [enabled]);

    return { position, denied };
}