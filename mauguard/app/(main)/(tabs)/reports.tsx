// app/(main)/reports.tsx
import React from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Status = "IDLE" | "SOLVED" | "ON WAY";

type Report = {
  id: string;
  title: string;
  date: string; // already formatted for display
  place: string;
  status: Status;
  image: any;
};

const DATA: Report[] = [
  {
    id: "r1",
    title: "Faulty Wire",
    date: "26 October 2025",
    place: "Royal Rd, Ernest Florent",
    status: "IDLE",
    image: require("../../../assets/images/faultywire.png"),
  },
  {
    id: "r2",
    title: "Faulty Wire",
    date: "26 October 2025",
    place: "Royal Rd, Ernest Florent",
    status: "SOLVED",
    image: require("../../../assets/images/faultywire.png"),
  },
  {
    id: "r3",
    title: "Faulty Wire",
    date: "26 October 2025",
    place: "Royal Rd, Ernest Florent",
    status: "ON WAY",
    image: require("../../../assets/images/faultywire.png"),
  },
];

const statusStyle = (s: Status) => {
  switch (s) {
    case "SOLVED":
      return { bg: "#27AE37", fg: "#FFFFFF" };
    case "ON WAY":
      return { bg: "#DD8100", fg: "#FFFFFF" };
    default:
      return { bg: "#111111", fg: "#FFFFFF" };
  }
};

const StatusPill = ({ status }: { status: Status }) => {
  const c = statusStyle(status);
  return (
    <View style={[styles.pill, { backgroundColor: c.bg }]}>
      <Text style={[styles.pillText, { color: c.fg }]}>{status}</Text>
    </View>
  );
};

const ReportItem = ({ r }: { r: Report }) => {
  return (
    <TouchableOpacity activeOpacity={0.9} style={styles.card}>
      <StatusPill status={r.status} />
      
      <Image source={r.image} style={styles.thumb} />
      
      <View style={{ flex: 1 }}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={1}>
            {r.title}
          </Text>
          <Text style={styles.dateText}>{r.date}</Text>
        </View>

        {/* location */}
        <View style={styles.metaRow}>
          <Image 
            source={require("../../../assets/icons/locationMark.png")} 
            style={{ width: 16, height: 16 }}
            resizeMode="contain"
          />
          <Text style={styles.metaText} numberOfLines={1}>
            {r.place}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default function ReportsScreen() {
  const insets = useSafeAreaInsets();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 26,
          paddingTop: 10,
          paddingBottom: 92 + insets.bottom, // room for tab bar
        }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.h1}>Your Reports</Text>

        {DATA.map((r) => (
          <ReportItem r={r} key={r.id} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  h1: {
    fontFamily: "Figtree-SemiBold",
    fontWeight: "600",
    fontSize: 32,
    color: "#111111",
    letterSpacing: -0.96,
    marginBottom: 20,
    marginTop: 6,
  },
  card: {
    flexDirection: "row",
    gap: 19,
    alignItems: "center",
    paddingTop: 18,
    paddingBottom: 18,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E0DCDC",
    backgroundColor: "#fff",
    marginBottom: 16,
    position: "relative",
  },
  thumb: {
    width: 75,
    height: 75,
    borderRadius: 8,
    backgroundColor: "#AEAEAE",
  },
  titleRow: {
    flexDirection: "column",
    gap: 1,
    marginBottom: 19,
  },
  title: {
    fontFamily: "Figtree-SemiBold",
    fontWeight: "600",
    fontSize: 20,
    color: "#111111",
    letterSpacing: -0.6,
  },
  dateText: {
    fontFamily: "Figtree-Medium",
    fontWeight: "500",
    fontSize: 12,
    color: "#737373",
    letterSpacing: -0.36,
  },
  pill: {
    position: "absolute",
    top: 11,
    right: 12,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  pillText: {
    fontFamily: "Figtree-Bold",
    fontWeight: "700",
    fontSize: 12,
    letterSpacing: 1.56,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaText: {
    fontFamily: "Figtree-Medium",
    fontWeight: "500",
    fontSize: 14,
    color: "#111111",
    letterSpacing: -0.42,
    flexShrink: 1,
  },
});
