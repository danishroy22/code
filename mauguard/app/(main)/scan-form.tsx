import React, { useEffect, useState } from "react";
import { View, Text, Image, TextInput, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Location from "expo-location";
import * as FileSystem from 'expo-file-system/legacy';
import { useLocalSearchParams, router } from "expo-router";
import Button from "../../components/Button";
import { findNearbyIncident } from "../../lib/incidentService";
import { calculateLocationImportance } from "../../lib/hospitalProximity";

type Category = "Pothole" | "Water" | "Electricity" | null;

export default function ScanForm() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ 
    uri?: string;
    lat?: string;
    lng?: string;
    aiCategory?: string;
    aiSeverity?: string;
    aiConfidence?: string;
    aiDescription?: string;
  }>();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Category>(null);
  const [injured, setInjured] = useState<boolean | null>(null);
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [address, setAddress] = useState<string>("Fetching address…");
  const [busy, setBusy] = useState(false);
  const [aiConfidence, setAiConfidence] = useState<number>(0);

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

  // Auto-fill form with AI results if available
  useEffect(() => {
    if (params.aiCategory) {
      console.log(`🤖 Auto-filling form with AI results: ${params.aiCategory}`);
      setCategory(params.aiCategory as Category);
      setTitle(params.aiDescription || params.aiCategory);
      
      if (params.aiConfidence) {
        setAiConfidence(parseFloat(params.aiConfidence));
      }
    }
  }, [params.aiCategory]);

  const canSubmit = !!params.uri && title.trim().length >= 5 && !!category && injured !== null && !!coords;

  const onSubmit = async () => {
    if (!canSubmit || busy) return;
    setBusy(true);
    
    try {
      let severityAi = parseInt(params.aiSeverity || "5");
      let locationImportance = 5;
      
      // Calculate hospital proximity score
      if (coords) {
        try {
          locationImportance = await calculateLocationImportance(coords.latitude, coords.longitude);
        } catch (error) {
          console.warn('Error calculating location importance:', error);
          locationImportance = 5;
        }
      }
      
      // Check for nearby similar incidents
      let duplicateParams = {};
      if (coords && category) {
        console.log(`🔍 Checking for similar incidents near (${coords.latitude}, ${coords.longitude})...`);
        const nearbyIncident = await findNearbyIncident(
          coords.latitude,
          coords.longitude,
          category,
          0.025 // 25 meters
        );
        
        if (nearbyIncident) {
          console.log(`✅ Found similar incident: ${nearbyIncident.title}`);
          duplicateParams = {
            duplicateId: nearbyIncident.id,
            duplicateTitle: nearbyIncident.title,
            duplicateAddress: nearbyIncident.address,
            duplicateReports: nearbyIncident.number_of_reports.toString(),
            duplicateUpvotes: nearbyIncident.no_of_upvotes.toString(),
            duplicateImage: nearbyIncident.thumbnail,
            duplicateDate: nearbyIncident.report_date,
          };
        } else {
          console.log('ℹ️ No similar incidents found');
        }
      }
      
      // Navigate to confirm screen with severity and location importance
      setBusy(false);
      router.push({
        pathname: "/(main)/scan-confirm",
        params: {
          uri: params.uri,
          title,
          type: category,
          lat: coords?.latitude.toString(),
          lng: coords?.longitude.toString(),
          severity: severityAi.toString(),
          locationImportance: locationImportance.toString(),
          injured: injured?.toString(),
          ...duplicateParams,
        },
      });
    } catch (error) {
      console.error('Error in onSubmit:', error);
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 26,
          paddingTop: insets.top + 10,
          paddingBottom: 32,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Title - centered */}
        <Text style={styles.pageTitle}>Enter Report Info</Text>

        {/* Card with photo and info */}
        <View style={styles.card}>
          {/* Photo */}
          {params.uri ? (
            <Image source={{ uri: params.uri }} style={styles.cardImage} />
          ) : (
            <View style={[styles.cardImage, { backgroundColor: "#AEAEAE" }]} />
          )}

          {/* Info section */}
          <View style={styles.cardInfo}>
            {/* Title input - subtle placeholder */}
            <View style={styles.titleSection}>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="Enter Issue (5-6 Words)"
                placeholderTextColor="rgba(17, 17, 17, 0.24)"
                style={styles.titleInput}
              />
              <View style={styles.titleFooter}>
                <Text style={styles.date}>10 November 2025</Text>
                {aiConfidence > 0 && (
                  <Text style={styles.aiConfidence}>
                    🤖 AI: {Math.round(aiConfidence * 100)}% confident
                  </Text>
                )}
              </View>
            </View>

            {/* Location */}
            <View style={styles.locationRow}>
              <Image
                source={require("../../assets/icons/locationMark.png")}
                style={{ width: 16, height: 16 }}
              />
              <Text style={styles.locationText}>{address}</Text>
            </View>
          </View>
        </View>

        {/* Report Type label - centered */}
        <Text style={styles.reportTypeLabel}>Report Type</Text>

        {/* Category pills with emoji */}
        <View style={styles.categoryRow}>
          <TouchableOpacity
            onPress={() => setCategory("Pothole")}
            style={[styles.categoryPill, category === "Pothole" && styles.categoryPillActive]}
          >
            <Text style={styles.emoji}>🕳️</Text>
            <Text style={styles.categoryText}>Pothole</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setCategory("Water")}
            style={[styles.categoryPill, category === "Water" && styles.categoryPillActive]}
          >
            <Text style={styles.emoji}>💧</Text>
            <Text style={styles.categoryText}>Water</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setCategory("Electricity")}
            style={[styles.categoryPill, category === "Electricity" && styles.categoryPillActive]}
          >
            <Text style={styles.emoji}>⚡</Text>
            <Text style={styles.categoryText}>Electricity</Text>
          </TouchableOpacity>
        </View>

        {/* Injury question */}
        <Text style={styles.reportTypeLabel}>Were you injured by this incident?</Text>

        <View style={styles.categoryRow}>
          <TouchableOpacity
            onPress={() => setInjured(true)}
            style={[styles.categoryPill, injured === true && styles.categoryPillActive, { flex: 1 }]}
          >
            <Text style={styles.emoji}>🤕</Text>
            <Text style={styles.categoryText}>Yes</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setInjured(false)}
            style={[styles.categoryPill, injured === false && styles.categoryPillActive, { flex: 1 }]}
          >
            <Text style={styles.emoji}>✅</Text>
            <Text style={styles.categoryText}>No</Text>
          </TouchableOpacity>
        </View>

        {/* Submit button */}
        <View style={styles.buttonContainer}>
          {busy ? (
            <ActivityIndicator color="#2B3150" />
          ) : (
            <Button
              variant="primary"
              onPress={canSubmit ? onSubmit : () => {}}
              style={{ opacity: canSubmit ? 1 : 0.5, width: "100%", maxWidth: 350 }}
            >
              Submit
            </Button>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  pageTitle: {
    fontFamily: "Figtree-SemiBold",
    fontWeight: "600",
    fontSize: 32,
    letterSpacing: -0.96,
    color: "#111111",
    marginBottom: 16,
    textAlign: "center",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E0DCDC",
    overflow: "hidden",
    marginBottom: 18,
  },
  cardImage: {
    width: "100%",
    height: 172,
    backgroundColor: "#AEAEAE",
  },
  cardInfo: {
    paddingHorizontal: 16,
    paddingVertical: 18,
    gap: 19,
  },
  titleSection: {
    gap: 1,
  },
  titleInput: {
    fontFamily: "Figtree-SemiBold",
    fontWeight: "600",
    fontSize: 20,
    letterSpacing: -0.6,
    color: "#111111",
    padding: 0,
    margin: 0,
  },
  date: {
    fontFamily: "Figtree-Medium",
    fontWeight: "500",
    fontSize: 12,
    letterSpacing: -0.36,
    color: "#737373",
  },
  titleFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  aiConfidence: {
    fontFamily: "Figtree-Medium",
    fontWeight: "500",
    fontSize: 12,
    letterSpacing: -0.36,
    color: "#2B7FBF",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  locationText: {
    fontFamily: "Figtree-Medium",
    fontWeight: "500",
    fontSize: 14,
    letterSpacing: -0.42,
    color: "#111111",
  },
  reportTypeLabel: {
    fontFamily: "Figtree-SemiBold",
    fontWeight: "600",
    fontSize: 16,
    letterSpacing: -0.48,
    color: "#111111",
    marginBottom: 12,
    textAlign: "center",
  },
  categoryRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 24,
  },
  categoryPill: {
    flex: 1,
    height: 96,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D4D4D4",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  categoryPillActive: {
    borderWidth: 2,
    borderColor: "#111111",
  },
  emoji: {
    fontSize: 36,
    lineHeight: 39,
  },
  categoryText: {
    fontFamily: "Figtree-SemiBold",
    fontWeight: "600",
    fontSize: 16,
    letterSpacing: -0.48,
    color: "#262626",
    textAlign: "center",
  },
  submitBtn: {
    marginTop: 85,
  },
  buttonContainer: {
    marginTop: 85,
    alignItems: "center",
    width: "100%",
  },
  loadingContainer: {
    marginTop: 85,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
  },
});
