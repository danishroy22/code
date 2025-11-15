import React, { useState } from "react";
import { View, Text, StyleSheet, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import IncidentCard from "../../components/IncidentCard";
import Button from "../../components/Button";
import { createIncident, addReportToIncident } from "../../lib/incidentService";
import { useAuth } from "../../lib/AuthContext";

export default function ScanConfirm() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false); // Prevent double submission
  const { 
    uri, 
    title, 
    type, 
    lat = "0", 
    lng = "0", 
    severity = "0",
    injured = "false",
    locationImportance = "5",
    duplicateId = '',
    duplicateTitle = '',
    duplicateAddress = '',
    duplicateReports = '0',
    duplicateUpvotes = '0',
    duplicateImage = '',
    duplicateDate = '',
  } = useLocalSearchParams<{
    uri: string; 
    title: string; 
    type: string; 
    lat?: string; 
    lng?: string; 
    severity?: string;
    injured?: string;
    locationImportance?: string;
    duplicateId?: string;
    duplicateTitle?: string;
    duplicateAddress?: string;
    duplicateReports?: string;
    duplicateUpvotes?: string;
    duplicateImage?: string;
    duplicateDate?: string;
  }>();

  const hasDuplicate = !!duplicateId;

  // Calculate age from date
  const calculateAge = (dateString: string): string => {
    if (!dateString) return 'Unknown';
    const now = new Date();
    const date = new Date(dateString);
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "1 day ago";
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
  };

  const saveIncident = async () => {
    // Prevent double submission
    if (submitted || loading) {
      console.warn("⚠️ Submit already in progress, ignoring duplicate request");
      return;
    }

    if (!uri || !title || !type || !lat || !lng) {
      Alert.alert("Error", "Missing required incident data");
      return;
    }

    try {
      setSubmitted(true); // Mark as submitted immediately
      setLoading(true);
      
      console.log("📝 Saving incident...");
      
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
        injured: injured === "true",
      });
      
      console.log("✅ Injury reported:", injured === "true" ? "Yes" : "No");
      console.log("✅ Incident saved successfully");

      // Navigate to success screen
      router.push({ 
        pathname: "/(main)/scan-success", 
        params: { mode: "saved", uri, title, type, lat, lng } 
      });
    } catch (error) {
      console.error("Failed to save incident:", error);
      setSubmitted(false); // Allow retry on error
      Alert.alert("Error", "Failed to save incident. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const goYes = async () => {
    // Prevent double submission
    if (submitted || loading) {
      console.warn("⚠️ Submit already in progress, ignoring duplicate request");
      return;
    }

    if (!user?.id) {
      Alert.alert("Error", "You must be logged in to report incidents");
      return;
    }

    try {
      setSubmitted(true); // Mark as submitted immediately
      setLoading(true);

      if (hasDuplicate) {
        // Add report to existing incident
        console.log("📝 Adding report to existing incident...");
        await addReportToIncident(user.id, duplicateId as string, injured === "true");
        
        console.log("Injury reported on duplicate:", injured === "true" ? "Yes" : "No");
        console.log("✅ Report added successfully");
        
        router.push({
          pathname: "/(main)/scan-success",
          params: { 
            mode: "added",
            uri: duplicateImage, 
            title: duplicateTitle, 
            type: duplicateAddress,
          },
        });
      } else {
        // This shouldn't happen, but fallback to creating new
        await saveIncident();
      }
    } catch (error) {
      console.error("Failed to add report:", error);
      setSubmitted(false); // Allow retry on error
      Alert.alert("Error", "Failed to add report. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const goNo = async () => {
    // Prevent double submission
    if (submitted || loading) {
      console.warn("⚠️ Submit already in progress, ignoring duplicate request");
      return;
    }
    // User says it doesn't match - create new incident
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
          {hasDuplicate ? "Does your report\nmatch this one?" : "Confirm your\nreport"}
        </Text>

        {hasDuplicate ? (
          <>
            {/* Existing incident card - show duplicate */}
            <IncidentCard
              image={duplicateImage ? { uri: duplicateImage } : require("../../assets/images/faultywire.png")}
              title={duplicateTitle}
              age={calculateAge(duplicateDate)}
              location={duplicateAddress}
              reports={parseInt(duplicateReports)}
              upvotes={parseInt(duplicateUpvotes)}
              upvoted={false}
              onUpvote={() => {}}
            />

            {/* Buttons for duplicate */}
            <View style={styles.buttonContainer}>
              <Button
                variant="primary"
                onPress={goYes}
                style={styles.button}
                disabled={loading}
              >
                {loading ? "Adding..." : "Yes, add my report"}
              </Button>

              <Button
                variant="secondary"
                onPress={goNo}
                style={styles.button}
                disabled={loading}
              >
                {loading ? "Saving..." : "No, create new"}
              </Button>
            </View>
          </>
        ) : (
          <>
            {/* No duplicate found - show new report preview */}
            <IncidentCard
              image={{ uri }}
              title={title}
              age="Just now"
              location={type}
              reports={1}
              upvotes={1}
              upvoted={true}
              onUpvote={() => {}}
            />

            <Text style={styles.infoText}>
              No similar reports found nearby. This will be created as a new incident.
            </Text>

            {/* Buttons for new report */}
            <View style={styles.buttonContainer}>
              <Button
                variant="primary"
                onPress={saveIncident}
                style={styles.button}
                disabled={loading}
              >
                {loading ? "Saving..." : "Confirm & Save"}
              </Button>

              <Button
                variant="secondary"
                onPress={() => router.back()}
                style={styles.button}
                disabled={loading}
              >
                Cancel
              </Button>
            </View>
          </>
        )}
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
  infoText: {
    fontFamily: "Figtree-Medium",
    fontSize: 14,
    color: "#737373",
    textAlign: "center",
    marginTop: 20,
    paddingHorizontal: 20,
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
