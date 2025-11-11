import React, { useEffect, useState } from "react";
import { View, Text, Image, TextInput, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator } from "react-native";
import * as Location from "expo-location";
import { useLocalSearchParams, router } from "expo-router";

type Category = "Pothole" | "Water" | "Electricity" | null;

export default function ScanForm() {
  const params = useLocalSearchParams<{ uri?: string }>();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Category>(null);
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [address, setAddress] = useState<string>("Fetching address…");
  const [busy, setBusy] = useState(false);

  // get GPS + reverse geocode once
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setAddress("Location permission denied");
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.LocationAccuracy.High });
      setCoords({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });

      const placemarks = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
      const p = placemarks[0];
      // build "Street, City" nicely with fallbacks
      const street = [p.streetNumber, p.street].filter(Boolean).join(" ") || p.name || "Unknown street";
      const city = p.city || p.subregion || p.region || "";
      setAddress(city ? `${street}, ${city}` : street);
    })();
  }, []);

  const canSubmit = !!params.uri && title.trim().length >= 5 && !!category && !!coords;

  const onSubmit = async () => {
    if (!canSubmit || busy) return;
    setBusy(true);
    // TODO: push to backend
    setTimeout(() => {
      setBusy(false);
      router.replace("/(main)/scan-confirm"); // or your confirm route
    }, 600);
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 32 }}>
      {/* Photo preview with space from top */}
      {params.uri ? (
        <Image source={{ uri: params.uri }} style={styles.preview} />
      ) : (
        <View style={[styles.preview, styles.previewEmpty]} />
      )}

      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="Enter Issue (5–6 Words)"
        placeholderTextColor="#9aa0a6"
        style={styles.input}
      />

      <Text style={styles.addr}>📍 {address}</Text>

      <Text style={styles.section}>Report Type</Text>
      <View style={{ flexDirection: "row", gap: 12 }}>
        {(["Pothole", "Water", "Electricity"] as const).map((c) => {
          const selected = category === c;
          return (
            <TouchableOpacity key={c} onPress={() => setCategory(c)} style={[styles.pill, selected && styles.pillActive]}>
              <Text style={[styles.pillText, selected && styles.pillTextActive]}>{c}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity onPress={onSubmit} disabled={!canSubmit || busy} style={[styles.submit, (!canSubmit || busy) && { opacity: 0.5 }]}>
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Submit</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  preview: {
    width: "100%",
    height: 190,
    borderRadius: 14,
    marginTop: 50, 
  },
  previewEmpty: { backgroundColor: "#e9eef6" },
  input: {
    marginTop: 14,
    borderWidth: 1,
    borderColor: "#e1e5ec",
    backgroundColor: "#fff",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    fontSize: 16,
  },
  addr: { marginTop: 10, color: "#374151", fontSize: 15 },
  section: { marginTop: 18, marginBottom: 10, fontWeight: "700", fontSize: 18, color: "#111827" },
  pill: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#D7DDEA",
    backgroundColor: "#fff",
  },
  pillActive: { borderColor: "#2563eb", backgroundColor: "#eaf1ff" },
  pillText: { fontSize: 16, color: "#111" },
  pillTextActive: { color: "#2563eb", fontWeight: "700" },
  submit: {
    marginTop: 22,
    backgroundColor: "#2563eb",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  submitText: { color: "#fff", fontSize: 17, fontWeight: "700" },
});
