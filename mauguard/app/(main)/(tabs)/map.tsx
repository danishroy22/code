import React, { useEffect, useRef, useState } from "react";
import { View, Text, Image, StyleSheet, Dimensions, Platform } from "react-native";
import "maplibre-gl/dist/maplibre-gl.css";
let maplibregl: any;
if (Platform.OS === "web") {
  // Only import maplibre-gl for web
  // @ts-ignore
  maplibregl = require("maplibre-gl");
}

const { width } = Dimensions.get("window");

function MapScreen() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<number | null>(null);

  const markers = [
    {
      id: 1,
      title: "Faulty Wire",
      description: "Royal Rd, Ernest Florent",
      coordinates: [57.4952, -20.2403],
      color: "red",
      reports: 28,
      image: require("../../../assets/images/faultywire.png"),
    },
    {
      id: 2,
      title: "Leaky Pipe",
      description: "Poupard Street, Paines Verte",
      coordinates: [57.4793, -20.2431],
      color: "yellow",
      reports: 21,
      image: require("../../../assets/images/onboarding3.png"),
    },
  ];

  useEffect(() => {
    if (Platform.OS !== "web") return;

    if (mapContainer.current) {
      const map = new maplibregl.Map({
        container: mapContainer.current,
        style: "https://demotiles.maplibre.org/style.json",
        center: [57.4952, -20.2403],
        zoom: 13,
      });

      markers.forEach((m) => {
        const el = document.createElement("div");
        el.style.width = "18px";
        el.style.height = "18px";
        el.style.borderRadius = "50%";
        el.style.border = "2px solid white";
        el.style.background = m.color;
        el.style.cursor = "pointer";
        el.onclick = () => setSelected(m.id);
        new maplibregl.Marker(el).setLngLat(m.coordinates as [number, number]).addTo(map);
      });
    }
  }, []);

  if (Platform.OS === "web") {
    return (
      <View style={styles.container}>
        <div ref={mapContainer} style={{ width: "100%", height: "100%" }} />
        {selected && (
          <View style={styles.popupCard}>
            <Image
              source={markers.find((m) => m.id === selected)?.image}
              style={styles.popupImage}
            />
            <View style={{ padding: 10 }}>
              <Text style={styles.popupTitle}>
                {markers.find((m) => m.id === selected)?.title}
              </Text>
              <Text style={styles.popupSubtitle}>
                📍 {markers.find((m) => m.id === selected)?.description}
              </Text>
              <Text style={styles.popupReports}>
                💬 {markers.find((m) => m.id === selected)?.reports} Reports
              </Text>
            </View>
          </View>
        )}
      </View>
    );
  }

  // Fallback message for mobile (Expo Go)
  return (
    <View style={styles.mobileFallback}>
      <Text style={styles.mobileText}>
        🗺️ Map view not supported in Expo Go yet. It’ll appear in web or standalone build.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  mobileFallback: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  mobileText: { fontSize: 16, textAlign: "center", color: "#444" },
  popupCard: {
    position: "absolute",
    bottom: 100,
    alignSelf: "center",
    backgroundColor: "#fff",
    borderRadius: 15,
    width: width * 0.9,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 8,
  },
  popupImage: {
    width: "100%",
    height: 120,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
  },
  popupTitle: { fontSize: 16, fontWeight: "bold", color: "#111" },
  popupSubtitle: { color: "#444", fontSize: 13, marginTop: 2 },
  popupReports: { color: "#555", fontSize: 13, marginTop: 2 },
});
export default MapScreen;