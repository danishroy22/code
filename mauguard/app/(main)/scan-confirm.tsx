import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

export default function ScanConfirm() {
  const router = useRouter();
  const { uri, title, type, lat = "", lng = "" } = useLocalSearchParams<{
    uri: string; title: string; type: string; lat?: string; lng?: string;
  }>();

  // Mock matched incident card (use your faultywire image)
  const matched = require("../../assets/images/faultywire.png");

  const goYes = () => {
    router.push({ pathname: "/(main)/scan-success", params: { mode: "updated", uri, title, type, lat, lng } });
  };
  const goNo = () => {
    router.push({ pathname: "/(main)/scan-success", params: { mode: "new", uri, title, type, lat, lng } });
  };

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text style={styles.h1}>Does your report{"\n"}match this one?</Text>

      <View style={styles.card}>
        <Image source={matched} style={styles.img} />
        <View style={{ padding: 12 }}>
          <Text style={styles.title}>Faulty Wire</Text>
          <Text style={styles.meta}>Royal Rd, Ernest Florent</Text>
          <Text style={styles.meta}>28 Reports</Text>
        </View>
      </View>

      <TouchableOpacity onPress={goYes} style={[styles.btn, { backgroundColor: "#2563eb" }]}>
        <Text style={styles.btnText}>Yes, add my report</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={goNo} style={[styles.btn, styles.btnGhost]}>
        <Text style={[styles.btnText, { color: "#111" }]}>No</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  h1: { fontSize: 22, fontWeight: "800", color: "#111827", marginBottom: 20, marginTop: 50 },
  card: { borderRadius: 14, overflow: "hidden", borderWidth: 1, borderColor: "#E5E7EB", backgroundColor: "#fff" },
  img: { width: "100%", height: 150 },
  title: { fontWeight: "800", fontSize: 16, color: "#111" },
  meta: { color: "#6B7280", marginTop: 4, fontSize: 13 },
  btn: { marginTop: 16, paddingVertical: 14, borderRadius: 24, alignItems: "center" },
  btnText: { color: "#fff", fontWeight: "700" },
  btnGhost: { backgroundColor: "#F3F4F6" },
});
