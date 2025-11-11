import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity, Share } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

export default function ScanSuccess() {
  const router = useRouter();
  const { mode = "new", uri } = useLocalSearchParams<{ mode?: "new" | "updated"; uri: string }>();

  const isNew = mode === "new";
  const onShare = async () => {
    try {
      await Share.share({ message: "I just reported an infrastructure issue on MauGuard." });
    } catch {}
  };

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text style={styles.h1}>{isNew ? "New Incident Created!" : "Incident Updated!"}</Text>

      <View style={styles.card}>
        <Image source={{ uri }} style={{ width: "100%", height: 150 }} />
        <View style={{ padding: 12 }}>
          <Text style={styles.title}>Faulty Wire</Text>
          <Text style={styles.meta}>Royal Rd, Ernest Florent</Text>
          <Text style={styles.meta}>{isNew ? "28 Reports" : "29 Reports"}</Text>
        </View>
      </View>

      <TouchableOpacity onPress={onShare} style={[styles.btn, styles.ghost]}>
        <Text style={[styles.btnText, { color: "#0F172A" }]}>Share Incident</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.replace("/(main)/home")} style={[styles.btn, { backgroundColor: "#2563eb" }]}>
        <Text style={styles.btnText}>Go To Home</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  h1: { fontSize: 22, fontWeight: "800", color: "#111827", marginBottom: 14, marginTop: 50 },
  card: { borderRadius: 14, overflow: "hidden", borderWidth: 1, borderColor: "#E5E7EB", backgroundColor: "#fff" },
  title: { fontWeight: "800", fontSize: 16, color: "#111" },
  meta: { color: "#6B7280", marginTop: 4, fontSize: 13 },
  btn: { marginTop: 14, paddingVertical: 14, borderRadius: 24, alignItems: "center" },
  btnText: { color: "#fff", fontWeight: "700" },
  ghost: { backgroundColor: "#F3F4F6" },
});
