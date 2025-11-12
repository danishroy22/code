import React from "react";
import { View, Text, StyleSheet, Share, TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import IncidentCard from "../../components/IncidentCard";
import { Ionicons } from "@expo/vector-icons";

export default function ScanSuccess() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { mode = "new", uri, title = "Unknown", type = "Unknown Location" } = useLocalSearchParams<{ 
    mode?: "new" | "updated"; 
    uri: string;
    title: string;
    type: string;
  }>();

  const isNew = mode === "new";
  const onShare = async () => {
    try {
      await Share.share({ message: "I just reported an infrastructure issue on MauGuard." });
    } catch {}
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
          {isNew ? "New Incident Created!" : "Incident Updated!"}
        </Text>

        {/* Incident card */}
        <IncidentCard
          image={uri ? { uri } : require("../../assets/images/faultywire.png")}
          title={String(title)}
          age="Just now"
          location={String(type)}
          reports={1}
          upvotes={1}
          upvoted={true}
          onUpvote={() => {}}
        />

        {/* Thank you message */}
        <Text style={styles.message}>
          Thank you for contributing to the improvement of your local infrsatructure. Proper authorities will review and adress your report shortly.
        </Text>

        {/* Buttons */}
        <View style={styles.buttonContainer}>
          {/* Share button - green */}
          <TouchableOpacity
            onPress={onShare}
            style={[styles.button, styles.shareButton]}
            activeOpacity={0.8}
          >
            <Ionicons name="share-outline" size={20} color="#FFFFFF" />
            <Text style={styles.buttonText}>Share Incident</Text>
          </TouchableOpacity>

          {/* Go to Home button - blue */}
          <TouchableOpacity
            onPress={() => router.replace("/(main)/(tabs)/home")}
            style={styles.button}
            activeOpacity={0.8}
          >
            <Ionicons name="home" size={20} color="#FFFFFF" />
            <Text style={styles.buttonText}>Go To Home</Text>
          </TouchableOpacity>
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
    textAlign: "center",
  },
  message: {
    fontFamily: "Figtree-Medium",
    fontWeight: "500",
    fontSize: 16,
    letterSpacing: -0.48,
    color: "#595959",
    textAlign: "center",
    marginTop: 64,
    lineHeight: 22,
  },
  buttonContainer: {
    marginTop: 50,
    gap: 12,
    alignItems: "center",
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    backgroundColor: "#2B3150",
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 99,
    width: "100%",
    maxWidth: 350,
  },
  shareButton: {
    backgroundColor: "#197655",
  },
  buttonText: {
    fontFamily: "Figtree-SemiBold",
    fontWeight: "600",
    fontSize: 16,
    letterSpacing: -0.48,
    color: "#FFFFFF",
  },
});
