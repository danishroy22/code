import React, { useEffect, useRef, useState } from "react";
import { Platform, View, Text, StyleSheet, Image, TouchableOpacity, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Location from "expo-location";
import * as FileSystem from 'expo-file-system/legacy';
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { API_CONFIG } from "../../../constants/api";

export default function SnapCamera() {
  const router = useRouter();
  const camRef = useRef<CameraView>(null);
  const [isProcessing, setIsProcessing] = useState(false);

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
    if (!camRef.current || isProcessing) return;
    setIsProcessing(true);

    try {
      console.log("📸 Photo captured, sending to CLIP API...");
      const photo = await camRef.current.takePictureAsync({ quality: 0.85, base64: false });
      
      // Get location
      let coords: { latitude: number; longitude: number } | null = null;
      try {
        const pos = await Location.getCurrentPositionAsync({});
        coords = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
      } catch { /* ignore, form will handle null */ }

      // Read image as base64 and send to CLIP API
      let aiResult = {
        category: null as string | null,
        severity_ai: 5,
        confidence: 0,
        description: "",
      };

      try {
        const base64Image = await FileSystem.readAsStringAsync(photo.uri, {
          encoding: 'base64',
        });

        console.log("🤖 Sending to CLIP API for analysis...");
        console.log(`📍 Using endpoint: ${API_CONFIG.CLIP_API_URL}/analyze-severity`);
        
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.REQUEST_TIMEOUT);

        const response = await fetch(`${API_CONFIG.CLIP_API_URL}/analyze-severity`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            image: base64Image,
          }),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (response.ok) {
          const result = await response.json();
          aiResult = {
            category: result.category || result.description || null,
            severity_ai: result.severity_ai || 5,
            confidence: result.confidence || 0,
            description: result.description || "",
          };
          console.log(`✅ AI Analysis Complete: ${aiResult.category} (Severity: ${aiResult.severity_ai}/5, Confidence: ${Math.round(aiResult.confidence * 100)}%)`);
        } else {
          console.warn('⚠️ CLIP API failed:', response.status);
        }
      } catch (apiError) {
        if (apiError instanceof Error && apiError.name === 'AbortError') {
          console.warn('⏱️ CLIP API timeout after 10s');
          console.warn('❌ Make sure:');
          console.warn('   1. Backend is running: npm run backend');
          console.warn(`   2. Backend IP is correct: ${API_CONFIG.CLIP_API_URL}`);
          console.warn('   3. Mobile device and backend are on same network');
          console.warn('   4. Firewall is not blocking port 5000');
        } else if (apiError instanceof Error) {
          console.warn(`⚠️ CLIP API error: ${apiError.message}`);
          console.warn('Network error details:', apiError);
          console.warn('❌ Troubleshooting:');
          console.warn(`   - API URL: ${API_CONFIG.CLIP_API_URL}`);
          console.warn('   - Check backend is running');
          console.warn('   - Check network connectivity');
          console.warn('   - Try using IPv4 address instead of hostname');
        } else {
          console.warn('⚠️ Unknown CLIP API error:', apiError);
        }
      }

      // Navigate to form with AI results and image
      router.push({
        pathname: "/(main)/scan-form",
        params: {
          uri: photo.uri,
          lat: coords?.latitude?.toString() ?? "",
          lng: coords?.longitude?.toString() ?? "",
          aiCategory: aiResult.category || "",
          aiSeverity: aiResult.severity_ai.toString(),
          aiConfidence: aiResult.confidence.toString(),
          aiDescription: aiResult.description,
        },
      });
    } catch (error) {
      console.error("❌ Error during snap:", error);
    } finally {
      setIsProcessing(false);
    }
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
          <TouchableOpacity 
            onPress={onSnap} 
            activeOpacity={0.9} 
            style={[styles.shutter, isProcessing && styles.shutterDisabled]}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Ionicons name="camera" size={28} color="#fff" />
            )}
          </TouchableOpacity>
          {isProcessing && (
            <Text style={styles.processingText}>Analyzing image...</Text>
          )}
        </View>
      </SafeAreaView>
    </View>
  );
}

const TAB_BAR_HEIGHT = 84;

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  primary: {
    backgroundColor: "#2B3150", paddingHorizontal: 18, paddingVertical: 12, borderRadius: 28,
  },
  primaryText: { color: "#fff", fontWeight: "600" },
  shutterWrap: {
    position: "absolute",
    bottom: TAB_BAR_HEIGHT + 20,
    width: "100%",
    alignItems: "center",
  },
  shutter: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: "#ef4444",
    alignItems: "center", justifyContent: "center",
    shadowColor: "#000", shadowOpacity: 0.25, shadowRadius: 8, elevation: 8,
  },
  shutterDisabled: {
    opacity: 0.6,
  },
  processingText: {
    color: "#fff",
    marginTop: 12,
    fontFamily: "Figtree-SemiBold",
    fontWeight: "600",
    fontSize: 14,
  },
});
