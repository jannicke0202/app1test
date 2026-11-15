// Web map with react-leaflet.
// Platform split based on: TDS200 H26 lecture code, session 12 (AllPostsMapView.tsx / .native.tsx).
// Sources:
//   - Expo Router, Platform-specific extensions: https://docs.expo.dev/router/advanced/platform-specific-modules/
//   - React Leaflet, Setup: https://react-leaflet.js.org/docs/start-setup/
//   - React Leaflet, Components (MapContainer, TileLayer, CircleMarker, Circle, Tooltip):
//     https://react-leaflet.js.org/docs/api-components/
//   - Leaflet issue #4968 / react-leaflet issue #453 (default marker images break in bundlers,
//     reason for using CircleMarker): https://github.com/Leaflet/Leaflet/issues/4968,
//     https://github.com/PaulLeCam/react-leaflet/issues/453
//   - MDN, dynamic import(): https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import
//   - OpenStreetMap attribution: https://www.openstreetmap.org/copyright

import { STATUS_COLORS } from "@/constants/statusColours";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { ChallengeMapProps, getCenter } from "./ChallengeMap.types";

type ReactLeaflet = typeof import("react-leaflet");
const LEAFLET_CSS = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";

export default function ChallengeMap({ items, selectedId, onSelect, userPosition }: ChallengeMapProps) {
    const [rl, setRl] = useState<ReactLeaflet | null>(null);

    useEffect(() => {
        // Load Leaflet's stylesheet once, then the library itself (browser only)
        if (!document.querySelector(`link[href="${LEAFLET_CSS}"]`)) {
            const link = document.createElement("link");
            link.rel = "stylesheet";
            link.href = LEAFLET_CSS;
            document.head.appendChild(link);
        }
        import("react-leaflet").then(setRl);
    }, []);

    if (!rl) return <View style={{ flex: 1 }} />;
    const { MapContainer, TileLayer, CircleMarker, Circle, Tooltip } = rl;
    const center = getCenter(items);

    return (
        <View style={{ flex: 1 }}>
            <MapContainer
                center={[center.latitude, center.longitude]}
                zoom={13}
                style={{ height: "100%", width: "100%" }}
            >
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution="&copy; OpenStreetMap contributors"
                />

                {/* CircleMarker avoids Leaflet's default pin images, which break in bundlers */}
                {/* Source: https://github.com/PaulLeCam/react-leaflet/issues/453 */}
                {items.map(({ challenge, status }) => (
                    <CircleMarker
                        key={challenge.id}
                        center={[challenge.latitude, challenge.longitude]}
                        radius={challenge.id === selectedId ? 12 : 9}
                        pathOptions={{ color: "#ffffff", weight: 2, fillColor: STATUS_COLORS[status], fillOpacity: 1 }}
                        eventHandlers={{ click: () => onSelect(challenge.id) }}
                    >
                        <Tooltip>{challenge.title}</Tooltip>
                    </CircleMarker>
                ))}

                {items
                    .filter(({ challenge }) => challenge.id === selectedId)
                    .map(({ challenge, status }) => (
                        <Circle
                            key={`radius-${challenge.id}`}
                            center={[challenge.latitude, challenge.longitude]}
                            radius={challenge.radiusMeters}
                            pathOptions={{ color: STATUS_COLORS[status], fillOpacity: 0.2 }}
                        />
                    ))}

                {userPosition && (
                    <CircleMarker
                        center={[userPosition.latitude, userPosition.longitude]}
                        radius={7}
                        pathOptions={{ color: "#ffffff", weight: 2, fillColor: "#2563eb", fillOpacity: 1 }}
                    >
                        <Tooltip>You are here</Tooltip>
                    </CircleMarker>
                )}
            </MapContainer>
        </View>
    );
}