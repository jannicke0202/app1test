// GPS part based on: TDS200 H26 lecture code, sessions 11-12 (expo-location permission + current position).
// Mock location and radius check written by me (Primary requirement 4).
// Sources:
//   - Expo Location (Accuracy.Balanced, permissions): https://docs.expo.dev/versions/v57.0.0/sdk/location/
//   - React, useCallback: https://react.dev/reference/react/useCallback
//   - Distance: haversine formula, see lib/geo.ts (https://www.movable-type.co.uk/scripts/latlong.html)

import { MOCK_LOCATION_OPTIONS } from "@/constants/mockLocations";
import { Challenge } from "@/constants/types";
import { useMockLocation } from "@/context/mockLocationContext";
import { distanceMeters, LatLng } from "@/lib/geo";
import * as Location from "expo-location";
import { useCallback, useState } from "react";

export type VerificationStatus =
    | "idle"      // not checked yet
    | "checking"
    | "verified"  // inside the radius
    | "outside"   // position known, but too far away
    | "denied"    // location permission refused
    | "error";    // GPS unavailable or failed

export interface VerificationState {
    status: VerificationStatus;
    distance: number | null;
    position: LatLng | null;
    source: "gps" | "mock" | null;
    message: string | null;
}

const INITIAL: VerificationState = {
    status: "idle", distance: null, position: null, source: null, message: null,
};

/**
 * Checks whether the user is within a challenge's completion radius.
 * Uses the simulated position when mock mode is on, otherwise the device GPS.
 */
export function useLocationVerification(challenge: Challenge | null) {
    const { enabled, selectedId } = useMockLocation();
    const [state, setState] = useState<VerificationState>(INITIAL);

    const verify = useCallback(async () => {
        if (!challenge) return;
        setState({ ...INITIAL, status: "checking" });

        try {
            let position: LatLng;
            let source: "gps" | "mock";

            if (enabled) {
                // Mock mode: derive the position from the selected option instead of asking the device
                const option = MOCK_LOCATION_OPTIONS.find((o) => o.id === selectedId)!;
                position = option.resolve(challenge, challenge.radiusMeters);
                source = "mock";
            } else {
                const { status } = await Location.requestForegroundPermissionsAsync();
                if (status !== "granted") {
                    setState({
                        ...INITIAL,
                        status: "denied",
                        message: "Location permission was denied. Allow it in settings, or turn on mock location.",
                    });
                    return;
                }
                const gps = await Location.getCurrentPositionAsync({
                    accuracy: Location.Accuracy.Balanced,
                });
                position = { latitude: gps.coords.latitude, longitude: gps.coords.longitude };
                source = "gps";
            }

            const distance = distanceMeters(position, challenge);
            const inside = distance <= challenge.radiusMeters;
            setState({
                status: inside ? "verified" : "outside",
                distance,
                position,
                source,
                message: inside
                    ? "Location verified."
                    : `You are ${Math.round(distance)} m away. Get within ${challenge.radiusMeters} m.`,
            });
        } catch {
            setState({
                ...INITIAL,
                status: "error",
                message: "Could not get your location. Check that location services are on, or use mock location.",
            });
        }
    }, [challenge, enabled, selectedId]);

    /** Clears the result, e.g. when the user switches mock option and must re-verify. */
    const reset = useCallback(() => setState(INITIAL), []);

    return { ...state, verify, reset };
}