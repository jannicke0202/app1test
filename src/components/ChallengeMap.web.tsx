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