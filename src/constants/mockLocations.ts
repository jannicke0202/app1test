// Own mock-location options (Primary requirement 4: predefined test locations inside/outside the radius).
// Positions are computed with offsetNorth() in lib/geo.ts (destination-point formula from
// https://www.movable-type.co.uk/scripts/latlong.html).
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