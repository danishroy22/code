// app/(main)/reports.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { supabase } from "../../../lib/supabase";

type Status = "not_started" | "in_progress" | "done";

type Report = {
  id: string;
  title: string;
  date: string;
  place: string;
  status: Status;
  image: string;
  reportCount: number;
  upvotes: number;
};

const statusStyle = (s: Status) => {
  const normalized = String(s).toLowerCase();
  if (normalized === "done")
    return { bg: "#27AE37", fg: "#FFFFFF", label: "DONE" };
  if (normalized === "in_progress")
    return { bg: "#DD8100", fg: "#FFFFFF", label: "IN PROGRESS" };
  return { bg: "#111111", fg: "#FFFFFF", label: "NOT STARTED" };
};

const StatusPill = ({ status }: { status: Status }) => {
  const c = statusStyle(status);
  return (
    <View style={[styles.pill, { backgroundColor: c.bg }]}>
      <Text style={[styles.pillText, { color: c.fg }]}>{c.label}</Text>
    </View>
  );
};

const ReportItem = ({ r }: { r: Report }) => {
  return (
    <TouchableOpacity activeOpacity={0.9} style={styles.card}>
      {/* Thumbnail */}
      <Image
        source={{ uri: r.image || "https://via.placeholder.com/75" }}
        style={styles.thumb}
      />

      {/* Right Container */}
      <View style={{ flex: 1 }}>
        {/* Title + Status */}
        <View style={styles.topRow}>
          <Text style={styles.title}>{r.title}</Text>
          <StatusPill status={r.status} />
        </View>

        {/* Date */}
        <Text style={styles.dateText}>{r.date}</Text>

        {/* Location */}
        <View style={styles.locationRow}>
          <Image
            source={require("../../../assets/icons/locationMark.png")}
            style={styles.locationIcon}
          />
          <Text style={styles.placeText}>{r.place}</Text>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <Text style={styles.statText}>📊 {r.reportCount} reports</Text>
          <Text style={styles.statText}>👍 {r.upvotes} upvotes</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default function ReportsScreen() {
  const insets = useSafeAreaInsets();
  const [reports, setReports] = useState<Report[]>([]);

  useEffect(() => {
    async function loadReports() {
      const { data, error } = await supabase
        .from("incident")
        .select(
          "incident_id, title, address, thumbnail, number_of_reports, no_of_upvotes, status, report_date"
        )
        .limit(100);

      if (error || !data) {
        console.error(error);
        return;
      }

      const formatted: Report[] = data.map((i: any) => ({
        id: i.incident_id,
        title: i.title || "Incident",
        date: i.report_date
          ? new Date(i.report_date).toLocaleDateString()
          : "Unknown",
        place: i.address || "Unknown Location",
        status: i.status || "not_started",
        image: i.thumbnail || "",
        reportCount: i.number_of_reports || 0,
        upvotes: i.no_of_upvotes || 0,
      }));

      setReports(formatted);
    }

    loadReports();
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 26,
          paddingBottom: insets.bottom + 80,
        }}
      >
        <Text style={styles.h1}>Your Reports</Text>

        {reports.map((r) => (
          <ReportItem r={r} key={r.id} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  h1: {
    fontFamily: "Figtree-SemiBold",
    fontSize: 32,
    color: "#111",
    marginBottom: 20,
    marginTop: 50,
    letterSpacing: -0.8,
  },

  card: {
    flexDirection: "row",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E4E4E4",
    backgroundColor: "#fff",
    marginBottom: 16,
    gap: 14,
  },

  thumb: {
    width: 80,
    height: 80,
    borderRadius: 10,
    backgroundColor: "#ccc",
  },

  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  title: {
    fontFamily: "Figtree-Bold",
    fontSize: 18,
    color: "#111",
    flexShrink: 1,
    marginRight: 10,
  },

  dateText: {
    fontFamily: "Figtree-Medium",
    fontSize: 13,
    color: "#555",
    marginTop: 2,
    marginBottom: 8,
  },

  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },

  pillText: {
    fontFamily: "Figtree-Bold",
    fontSize: 11,
    letterSpacing: 1,
  },

  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },

  locationIcon: {
    width: 16,
    height: 16,
    marginRight: 6,
    resizeMode: "contain",
  },

  placeText: {
    fontFamily: "Figtree-Medium",
    fontSize: 14,
    color: "#111",
    flexShrink: 1,
  },

  statsRow: {
    flexDirection: "row",
    gap: 18,
    marginTop: 6,
  },

  statText: {
    fontFamily: "Figtree-Medium",
    fontSize: 13,
    color: "#444",
  },
});
