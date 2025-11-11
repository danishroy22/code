import React, { useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

const { width } = Dimensions.get("window");

type Incident = {
  id: number;
  title: string;
  subtitle: string;
  image: any;
  reports: number;
  upvotes: number;
  upvoted: boolean;
  age: string;
};

export default function Home() {
  const [incidents, setIncidents] = useState<Incident[]>([
    {
      id: 1,
      title: "Faulty Wire",
      subtitle: "Royal Rd, Ernest Florent",
      image: require("../../../assets/images/faultywire.png"),
      reports: 28,
      upvotes: 208,
      upvoted: false,
      age: "1 day old",
    },
    {
      id: 2,
      title: "Leaky Pipe",
      subtitle: "Poupard Street, Paines Verte",
      image: require("../../../assets/images/faultywire.png"),
      reports: 21,
      upvotes: 174,
      upvoted: false,
      age: "2 days old",
    },
  ]);

  const handleUpvote = (id: number) => {
    setIncidents(prev =>
      prev.map(item =>
        item.id === id && !item.upvoted
          ? { ...item, upvotes: item.upvotes + 1, upvoted: true }
          : item
      )
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
      >
        {/* tiny white space before the banner */}
        <View style={styles.topSpacer} />

        {/* HERO HEADER */}
        <View style={styles.headerWrap}>
          <LinearGradient
            colors={["#2A59FF", "#1E46EA"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.headerGradient}
          />
          {/* lighter Group3 overlay */}
          <Image
            source={require("../../../assets/images/Group3.png")}
            resizeMode="cover"
            style={styles.headerLogoPattern}
          />
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Welcome, Vamkesh</Text>
            <Text style={styles.headerSubtitle}>
              Help out by upvoting incidents below.
            </Text>
          </View>
        </View>

        {/* List header */}
        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>Incidents</Text>
          <TouchableOpacity activeOpacity={0.8} style={styles.latestPill}>
            <Text style={styles.latestText}>Latest</Text>
            <Ionicons name="chevron-down" size={14} color="#111" />
          </TouchableOpacity>
        </View>

        {/* Cards */}
        {incidents.map((incident) => (
          <View style={styles.card} key={incident.id}>
            <Image
              source={incident.image}
              style={styles.cardImage}
              resizeMode="cover"
            />

            <View style={styles.cardBody}>
              <Text style={styles.cardTitle}>{incident.title}</Text>
              <Text style={styles.cardAge}>{incident.age}</Text>

              <View style={styles.row}>
                <View style={styles.inline}>
                  <Ionicons
                    name="location-outline"
                    size={16}
                    color="#1a1a1a"
                    style={{ marginRight: 6 }}
                  />
                  <Text style={styles.metaText}>{incident.subtitle}</Text>
                </View>
              </View>

              <View style={[styles.row, { marginTop: 8 }]}>
                <View style={styles.inline}>
                  <Ionicons
                    name="chatbubble-outline"
                    size={16}
                    color="#1a1a1a"
                    style={{ marginRight: 6 }}
                  />
                  <Text style={styles.metaText}>{incident.reports} Reports</Text>
                </View>

                {/* upvote widget */}
                <TouchableOpacity
                  activeOpacity={incident.upvoted ? 1 : 0.8}
                  onPress={() => handleUpvote(incident.id)}
                  disabled={incident.upvoted}
                  style={[
                    styles.votePill,
                    incident.upvoted && styles.votePillActive,
                  ]}
                >
                  <View style={styles.voteInnerSquare}>
                    <Ionicons
                      name="arrow-up"
                      size={20}
                      color="#2549FF"
                      style={{ marginTop: -1 }}
                    />
                  </View>
                  <Text style={styles.voteCount}>{incident.upvotes}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const CARD_RADIUS = 16;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F6F7FB",
  },
  scrollContainer: {
    paddingBottom: 120,
  },

  /** slim white gap above banner **/
  topSpacer: {
    height: 50, // tweak 6–10 to match your device/figma
    backgroundColor: "#FFFFFF",
  },

  /** HEADER **/
  headerWrap: {
    width,
    height: 124,
    overflow: "hidden",
    position: "relative",
    justifyContent: "flex-end",
  },
  headerGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  headerLogoPattern: {
    position: "absolute",
    top: 0,
    left: 70,
    width: width * 2,   // slightly larger so the curves match the mock
    height: 300,
    opacity: 0.70,      // lighter than before
  },
  headerContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
    paddingTop: Platform.OS === "android" ? 10 : 0,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: 0.2,
  },
  headerSubtitle: {
    marginTop: 4,
    fontSize: 13,
    color: "#EAF0FF",
    fontWeight: "500",
  },

  /** LIST HEADER **/
  listHeader: {
    marginTop: 12,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  listTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0A0A0A",
  },
  latestPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F4FA",
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 12,
    gap: 6,
  },
  latestText: {
    fontSize: 13,
    color: "#111",
    fontWeight: "600",
  },

  /** CARD **/
  card: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: CARD_RADIUS,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    overflow: "hidden",
  },
  cardImage: {
    width: "100%",
    height: 160,
  },
  cardBody: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0A0A0A",
    marginBottom: 4,
  },
  cardAge: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 8,
    fontWeight: "500",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  inline: {
    flexDirection: "row",
    alignItems: "center",
    flexShrink: 1,
  },
  metaText: {
    fontSize: 13,
    color: "#222",
    fontWeight: "600",
    flexShrink: 1,
  },

  /** UPVOTE **/
  votePill: {
    width: 54,
    height: 64,
    borderRadius: 14,
    backgroundColor: "#2549FF",
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 8,
    paddingBottom: 8,
    shadowColor: "#2549FF",
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  votePillActive: {
    backgroundColor: "#2549FF",
  },
  voteInnerSquare: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  voteCount: {
    fontSize: 12,
    fontWeight: "800",
    color: "#FFFFFF",
    lineHeight: 14,
  },
});
