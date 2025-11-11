import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import IncidentCard from "../../components/IncidentCard";
import Button from "../../components/Button";

export default function ScanConfirm() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { uri, title, type, lat = "", lng = "" } = useLocalSearchParams<{
    uri: string; title: string; type: string; lat?: string; lng?: string;
  }>();

  const goYes = () => {
    router.push({ pathname: "/(main)/scan-success", params: { mode: "updated", uri, title, type, lat, lng } });
  };
  const goNo = () => {
    router.push({ pathname: "/(main)/scan-success", params: { mode: "new", uri, title, type, lat, lng } });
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
          >
            Yes, add my report
          </Button>

          <Button
            variant="secondary"
            onPress={goNo}
            style={styles.button}
          >
            No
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
