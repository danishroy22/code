import React, { useState } from "react";
import { View, Text, StyleSheet, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import IncidentCard from "../../components/IncidentCard";
import Button from "../../components/Button";
import { createIncident } from "../../lib/incidentService";
import { useAuth } from "../../lib/AuthContext";

export default function ScanConfirm() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const { uri, title, type, lat = "0", lng = "0", severity = "0", locationImportance = "5" } = useLocalSearchParams<{
    uri: string; title: string; type: string; lat?: string; lng?: string; severity?: string; locationImportance?: string;
  }>();

  const saveIncident = async () => {
    if (!uri || !title || !type || !lat || !lng) {
      Alert.alert("Error", "Missing required incident data");
      return;
    }

    try {
      setLoading(true);
      
      // Save to Supabase
      const latitude = parseFloat(lat);
      const longitude = parseFloat(lng);
      
      if (isNaN(latitude) || isNaN(longitude)) {
        Alert.alert("Error", "Invalid location coordinates");
        return;
      }

      await createIncident({
        title: title,
        thumbnail: uri,
        address: type,
        latitude: latitude,
        longitude: longitude,
        userId: user?.id,
        severity_ai: parseInt(severity || "0"),
        location_importance: parseInt(locationImportance || "5"),
      });

      // Navigate to success screen
      router.push({ 
        pathname: "/(main)/scan-success", 
        params: { mode: "saved", uri, title, type, lat, lng } 
      });
    } catch (error) {
      console.error("Failed to save incident:", error);
      Alert.alert("Error", "Failed to save incident. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const goYes = async () => {
    await saveIncident();
  };

  const goNo = async () => {
    // Save incident even if user says it doesn't match existing one
    await saveIncident();
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
      <View
        style={{
          paddingHorizontal: 26,
          paddingTop: insets.top + 10,
          paddingBottom: 32,
        }}
      >
        {/* Title */}
        <Text style={styles.title}>
          Does your report{"\n"}match this one?
        </Text>

        {/* Existing incident card */}
        <IncidentCard
          image={require("../../assets/images/faultywire.png")}
          title="Faulty Wire"
          age="1 day old"
          location="Royal Rd, Ernest Florent"
          reports={28}
          upvotes={208}
          upvoted={true}
          onUpvote={() => {}}
        />

        {/* Buttons */}
        <View style={styles.buttonContainer}>
          <Button
            variant="primary"
            onPress={goYes}
            style={styles.button}
            disabled={loading}
          >
            {loading ? "Saving..." : "Yes, add my report"}
          </Button>

          <Button
            variant="secondary"
            onPress={goNo}
            style={styles.button}
            disabled={loading}
          >
            {loading ? "Saving..." : "No"}
          </Button>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: "Figtree-SemiBold",
    fontWeight: "600",
    fontSize: 32,
    letterSpacing: -0.96,
    color: "#111111",
    marginBottom: 20,
    lineHeight: 38,
  },
  buttonContainer: {
    marginTop: 80,
    gap: 16,
    alignItems: "center",
  },
  button: {
    width: "100%",
    maxWidth: 350,
  },
});
