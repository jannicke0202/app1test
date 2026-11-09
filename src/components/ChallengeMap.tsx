import { STATUS_COLORS } from "@/constants/statusColours";
import { useEffect, useMemo, useRef, useState } from "react";
import { View } from "react-native";
import { WebView, WebViewMessageEvent } from "react-native-webview";
import { ChallengeMapProps, getCenter, MapItem } from "./ChallengeMap.types";

/** Builds a self-contained Leaflet page. Markers are baked in; selection and user position are injected later. */
function buildHtml(items: MapItem[]): string {
    const center = getCenter(items);
    const data = items.map(({ challenge, status }) => ({
        id: challenge.id,
        lat: challenge.latitude,
        lng: challenge.longitude,
        radius: challenge.radiusMeters,
        color: STATUS_COLORS[status],
    }));
    // Escape "<" so challenge data can never close the script tag
    const json = JSON.stringify(data).replace(/</g, "\\u003c");

    return `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<style>html,body,#map{height:100%;margin:0;padding:0}</style>
</head><body><div id="map"></div>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
  const items = ${json};
  const map = L.map('map').setView([${center.latitude}, ${center.longitude}], 13);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19, attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);
  if (items.length > 0) {
    map.fitBounds(items.map(i => [i.lat, i.lng]), { padding: [40, 40], maxZoom: 15 });
  }
  items.forEach(i => {
    L.circleMarker([i.lat, i.lng], { radius: 9, color: '#fff', weight: 2, fillColor: i.color, fillOpacity: 1 })
      .addTo(map)
      .on('click', () => window.ReactNativeWebView.postMessage(i.id)); // tell React Native which marker was tapped
  });
  let radiusCircle = null, userMarker = null;
  // Called from React Native: draws the completion radius of the selected challenge
  window.selectChallenge = function (id) {
    if (radiusCircle) { map.removeLayer(radiusCircle); radiusCircle = null; }
    const i = items.find(x => x.id === id);
    if (i) radiusCircle = L.circle([i.lat, i.lng], { radius: i.radius, color: i.color, fillOpacity: 0.2 }).addTo(map);
  };
  // Called from React Native: shows the "you are here" dot
  window.setUser = function (lat, lng) {
    if (userMarker) map.removeLayer(userMarker);
    userMarker = L.circleMarker([lat, lng], { radius: 7, color: '#fff', weight: 2, fillColor: '#2563eb', fillOpacity: 1 }).addTo(map);
  };
</script></body></html>`;
}

export default function ChallengeMap({ items, selectedId, onSelect, userPosition }: ChallengeMapProps) {
    const webViewRef = useRef<WebView>(null);
    const [ready, setReady] = useState(false);

    // Rebuild the page only when the challenges or their statuses really change.
    // Without this signature the page would reload on every render of the screen.
    const signature = items
        .map((i) => `${i.challenge.id}:${i.status}:${i.challenge.latitude}:${i.challenge.longitude}:${i.challenge.radiusMeters}`)
        .join("|");
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const html = useMemo(() => buildHtml(items), [signature]);

    // Push the selected challenge into the page once it has loaded
    useEffect(() => {
        if (!ready) return;
        webViewRef.current?.injectJavaScript(`window.selectChallenge(${JSON.stringify(selectedId)});true;`);
    }, [ready, selectedId]);

    // Push the user's position into the page
    useEffect(() => {
        if (!ready || !userPosition) return;
        webViewRef.current?.injectJavaScript(`window.setUser(${userPosition.latitude}, ${userPosition.longitude});true;`);
    }, [ready, userPosition]);

    return (
        <View style={{ flex: 1 }}>
            <WebView
                ref={webViewRef}
                originWhitelist={["*"]}
                source={{ html }}
                javaScriptEnabled
                onLoadStart={() => setReady(false)}
                onLoadEnd={() => setReady(true)}
                onMessage={(e: WebViewMessageEvent) => onSelect(e.nativeEvent.data)}
            />
        </View>
    );
}