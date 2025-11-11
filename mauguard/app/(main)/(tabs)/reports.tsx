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
    <View
      style={[
        styles.pill,
        { backgroundColor: c.bg, borderColor: c.bg, paddingHorizontal: 10, marginRight: -14 },
      ]}
    >
      <Text style={[styles.pillText, { color: c.fg }]}>{status}</Text>
    </View>
  );
};

const ReportItem = ({ r }: { r: Report }) => {
  return (
    <TouchableOpacity activeOpacity={0.9} style={styles.card}>
      <Image source={r.image} style={styles.thumb} />
      <View style={{ flex: 1 }}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={1}>
            {r.title}
          </Text>
          <StatusPill status={r.status} />
        </View>

        {/* date */}
        <View style={styles.metaRow}>
          <Ionicons name="calendar-outline" size={14} color="#6B7280" />
          <Text style={styles.metaText} numberOfLines={1}>
            {r.date}
          </Text>
        </View>

        {/* location */}
        <View style={[styles.metaRow, { marginTop: 6 }]}>
          <Ionicons name="location-outline" size={14} color="#6B7280" />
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
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F6F7FB" }}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 35,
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
    fontSize: 22,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 20,
    marginTop: 6,
  },
  card: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    padding: 30,
    borderRadius: 14,
    backgroundColor: "#fff",
    marginBottom: 12,
    // soft shadow (iOS) + elevation (Android)
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 3,
  },
  thumb: {
    width: 52,
    height: 52,
    borderRadius: 10,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  title: {
    flex: 1,
    fontSize: 15.5,
    fontWeight: "700",
    color: "#111827",
  },
  pill: {
    height: 22,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
    marginLeft: 10,
  },
  pillText: { fontSize: 11, fontWeight: "700", letterSpacing: 0.2 },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaText: { fontSize: 12.5, color: "#6B7280", flexShrink: 1 },
});
