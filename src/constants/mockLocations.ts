import { LatLng, offsetNorth } from "@/lib/geo";

export type MockLocationId = "inside" | "just_outside" | "far_away";

export interface MockLocationOption {
    id: MockLocationId;
    label: string;
    /** Computes the simulated position for a given challenge. */
    resolve: (target: LatLng, radiusMeters: number) => LatLng;
}

export const MOCK_LOCATION_OPTIONS: MockLocationOption[] = [
    {
        id: "inside",
        label: "Inside radius",
        resolve: (target, radius) => offsetNorth(target, radius * 0.5), // halfway to the edge
    },
    {
        id: "just_outside",
        label: "Just outside radius",
        resolve: (target, radius) => offsetNorth(target, radius + 50), // 50 m beyond the edge
    },
    {
        id: "far_away",
        label: "Far away (5 km)",
        resolve: (target) => offsetNorth(target, 5000),
    },
];