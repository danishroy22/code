import React, { useEffect, useRef, useState } from "react";
import { Platform, View, Text, StyleSheet, Image, TouchableOpacity, SafeAreaView } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function SnapCamera() {
  const router = useRouter();
  const camRef = useRef<CameraView>(null);

  // permissions
  const [camPerm, requestCamPerm] = useCameraPermissions();
  const [locStatus, setLocStatus] = useState<"granted" | "denied" | "undetermined">("undetermined");

  useEffect(() => {
    (async () => {
      if (!camPerm?.granted) await requestCamPerm();
      const { status } = await Location.requestForegroundPermissionsAsync();
      setLocStatus(status === "granted" ? "granted" : "denied");
    })();
  }, []);

  const onSnap = async () => {
    if (!camRef.current) return;
    const photo = await camRef.current.takePictureAsync({ quality: 0.85, base64: false });
    let coords: { latitude: number; longitude: number } | null = null;
    try {
      const pos = await Location.getCurrentPositionAsync({});
      coords = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
    } catch { /* ignore, form will handle null */ }

    router.push({
      pathname: "/(main)/scan-form",
      params: {
        uri: photo.uri,
        lat: coords?.latitude?.toString() ?? "",
        lng: coords?.longitude?.toString() ?? "",
      },
    });
  };

  if (!camPerm) return null;

  if (!camPerm.granted) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={{ fontSize: 16, marginBottom: 12 }}>Camera permission is required</Text>
        <TouchableOpacity style={styles.primary} onPress={requestCamPerm}>
          <Text style={styles.primaryText}>Grant Access</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#000" }}>
      <CameraView
        ref={camRef}
        style={StyleSheet.absoluteFillObject}
        facing="back"
        enableTorch={false}
      />
      {/* shutter */}
      <SafeAreaView pointerEvents="box-none" style={StyleSheet.absoluteFill}>
        <View style={styles.shutterWrap}>
          <TouchableOpacity onPress={onSnap} activeOpacity={0.9} style={styles.shutter}>
            <Ionicons name="camera" size={28} color="#fff" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

const TAB_BAR_HEIGHT = 84;

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  primary: {
    backgroundColor: "#2563eb", paddingHorizontal: 18, paddingVertical: 12, borderRadius: 28,
  },
  primaryText: { color: "#fff", fontWeight: "600" },
  shutterWrap: {
    position: "absolute",
    bottom: TAB_BAR_HEIGHT / 2 + 8, // keeps it above your tab bar on both platforms
    width: "100%",
    alignItems: "center",
  },
  shutter: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: "#ef4444",
    alignItems: "center", justifyContent: "center",
    shadowColor: "#000", shadowOpacity: 0.25, shadowRadius: 8, elevation: 8,
  },
});
