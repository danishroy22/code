// app/(main)/profile.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  Switch,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";

const PRIMARY = "#2563eb";
const BG = "#FFFFFF";
const TEXT = "#111827";
const MUTED = "#6B7280";
const CARD = "#FFFFFF";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const [notify, setNotify] = useState(true);
  const [dark, setDark] = useState(false);

  const user = {
    name: "Vamkesh",
    email: "vamkesh@email.com",
    phone: "+230 5 123 4567",
    location: "Port Louis, Mauritius",
    avatar: require("../../../assets/images/MauGuard.png"), // brand icon as placeholder
    reports: 28,
    upvotes: 412,
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
      <ScrollView
        style={{ backgroundColor: "#FFFFFF" }}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: insets.top + 10,
          paddingBottom: 92 + insets.bottom,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Card */}
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <View style={styles.avatarWrap}>
              <Image source={user.avatar} style={styles.avatar} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{user.name}</Text>
              <Text style={styles.muted}>{user.email}</Text>
              <Text style={styles.muted}>{user.phone}</Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => router.push("/(main)/profile-edit")}
              style={styles.editBtn}
            >
              <Ionicons name="create-outline" size={18} color={PRIMARY} />
              <Text style={styles.editTxt}>Edit</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.metaRow}>
            <Ionicons name="location-outline" size={16} color={MUTED} />
            <Text style={styles.muted}>{user.location}</Text>
          </View>

          <View style={styles.statsRow}>
            <Stat label="My Reports" value={user.reports} />
            <View style={styles.divider} />
            <Stat label="Upvotes" value={user.upvotes} />
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.card}>
          <Row
            icon={<Ionicons name="albums-outline" size={20} color={PRIMARY} />}
            title="My Reports"
            subtitle="View and track your submissions"
            onPress={() => router.push("/(main)/reports")}
          />
          <Separator />
          <Row
            icon={<Ionicons name="bookmark-outline" size={20} color={PRIMARY} />}
            title="Saved Places"
            subtitle="Frequently reported locations"
            onPress={() => router.push("/(main)/saved-places")}
          />
          <Separator />
          <Row
            icon={<Ionicons name="shield-checkmark-outline" size={20} color={PRIMARY} />}
            title="Privacy & Security"
            subtitle="Manage permissions and data"
            onPress={() => router.push("/(main)/privacy")}
          />
        </View>

        {/* Preferences */}
        <View style={styles.card}>
          <Row
            icon={<Ionicons name="notifications-outline" size={20} color={PRIMARY} />}
            title="Notifications"
            subtitle="Incident updates & reminders"
            right={
              <Switch
                value={notify}
                onValueChange={setNotify}
                thumbColor={notify ? "#fff" : "#fff"}
                trackColor={{ false: "#D1D5DB", true: PRIMARY }}
              />
            }
          />
          <Separator />
          <Row
            icon={<MaterialCommunityIcons name="theme-light-dark" size={20} color={PRIMARY} />}
            title="Dark Mode"
            subtitle="Reduce eye strain"
            right={
              <Switch
                value={dark}
                onValueChange={setDark}
                thumbColor={dark ? "#fff" : "#fff"}
                trackColor={{ false: "#D1D5DB", true: PRIMARY }}
              />
            }
          />
        </View>

        {/* Support */}
        <View style={styles.card}>
          <Row
            icon={<Ionicons name="help-circle-outline" size={20} color={PRIMARY} />}
            title="Help & Support"
            subtitle="FAQs and contact"
            onPress={() => router.push("/(main)/help")}
          />
          <Separator />
          <Row
            icon={<Ionicons name="information-circle-outline" size={20} color={PRIMARY} />}
            title="About MauGuard"
            subtitle="Version 1.0.0"
            onPress={() => router.push("/(main)/about")}
          />
        </View>

        {/* Logout */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => router.replace("/(main)/login")}
          style={styles.logoutBtn}
        >
          <Ionicons name="log-out-outline" size={18} color="#EF4444" />
          <Text style={styles.logoutTxt}>Log Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

/* --- small components --- */
const Stat = ({ label, value }: { label: string; value: number }) => (
  <View style={{ flex: 1, alignItems: "center" }}>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const Row = ({
  icon,
  title,
  subtitle,
  right,
  onPress,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  onPress?: () => void;
}) => (
  <TouchableOpacity
    activeOpacity={0.9}
    onPress={onPress}
    style={styles.row}
    disabled={!onPress && !right}
  >
    <View style={styles.rowIcon}>{icon}</View>
    <View style={{ flex: 1 }}>
      <Text style={styles.rowTitle}>{title}</Text>
      {!!subtitle && <Text style={styles.rowSub}>{subtitle}</Text>}
    </View>
    {right ? right : <Ionicons name="chevron-forward" size={18} color={MUTED} />}
  </TouchableOpacity>
);

const Separator = () => <View style={styles.separator} />;

/* --- styles --- */
const styles = StyleSheet.create({
  card: {
    backgroundColor: CARD,
    borderRadius: 16,
    padding: 14,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 3,
  },
  headerRow: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  avatarWrap: {
    width: 58,
    height: 58,
    borderRadius: 14,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  avatar: { width: 40, height: 40, borderRadius: 8, resizeMode: "contain" },
  name: { 
    fontSize: 18, 
    fontFamily: "Figtree-Bold", 
    fontWeight: "700", 
    color: TEXT 
  },
  muted: { 
    color: MUTED, 
    fontSize: 13, 
    fontFamily: "Figtree-Medium",
    fontWeight: "500",
    marginTop: 2 
  },
  editBtn: {
    paddingHorizontal: 10,
    height: 30,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: PRIMARY,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 6,
    marginLeft: 8,
  },
  editTxt: { 
    color: PRIMARY, 
    fontFamily: "Figtree-Bold",
    fontWeight: "700", 
    fontSize: 13 
  },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
  },
  statValue: { 
    fontSize: 18, 
    fontFamily: "Figtree-ExtraBold",
    fontWeight: "800", 
    color: TEXT 
  },
  statLabel: { 
    fontSize: 12, 
    fontFamily: "Figtree-Medium",
    fontWeight: "500",
    color: MUTED, 
    marginTop: 2 
  },
  divider: { width: 1, height: 28, backgroundColor: "#E5E7EB" },
  row: { flexDirection: "row", alignItems: "center", paddingVertical: 10 },
  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  rowTitle: { 
    fontSize: 15, 
    fontFamily: "Figtree-Bold",
    fontWeight: "700", 
    color: TEXT 
  },
  rowSub: { 
    fontSize: 12.5, 
    fontFamily: "Figtree-Medium",
    fontWeight: "500",
    color: MUTED, 
    marginTop: 2 
  },
  separator: {
    height: 1,
    backgroundColor: "#EEF0F5",
    marginVertical: 6,
  },
  logoutBtn: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FECACA",
    backgroundColor: "#FFF1F2",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  logoutTxt: { 
    color: "#EF4444", 
    fontFamily: "Figtree-ExtraBold",
    fontWeight: "800", 
    fontSize: 15 
  },
});
