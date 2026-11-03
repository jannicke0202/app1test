export interface LatLng {
    latitude: number;
    longitude: number;
}

const EARTH_RADIUS_M = 6371000;
const toRad = (degrees: number) => (degrees * Math.PI) / 180;

/** Distance in meters between two coordinates (haversine formula, accurate for short and long distances). */
export function distanceMeters(a: LatLng, b: LatLng): number {
    const dLat = toRad(b.latitude - a.latitude);
    const dLon = toRad(b.longitude - a.longitude);
    const h =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLon / 2) ** 2;
    return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
}

export function isWithinRadius(position: LatLng, target: LatLng, radiusMeters: number): boolean {
    return distanceMeters(position, target) <= radiusMeters;
}

/** Returns a point the given number of meters due north of origin. Used to build mock positions. */
export function offsetNorth(origin: LatLng, meters: number): LatLng {
    const deltaLat = (meters / EARTH_RADIUS_M) * (180 / Math.PI);
    return { latitude: origin.latitude + deltaLat, longitude: origin.longitude };
}