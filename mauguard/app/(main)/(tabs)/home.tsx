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
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import IncidentCard from "../../../components/IncidentCard";

const { width } = Dimensions.get("window");

type Incident = {
  id: number;
  title: string;
  location: string;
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
      location: "Royal Rd, Ernest Florent",
      image: require("../../../assets/images/faultywire.png"),
      reports: 28,
      upvotes: 208,
      upvoted: false,
      age: "1 day old",
    },
    {
      id: 2,
      title: "Leaky Pipe",
      location: "Poupard Street, Paines Verte",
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
        item.id === id
          ? { 
              ...item, 
              upvotes: item.upvoted ? item.upvotes - 1 : item.upvotes + 1, 
              upvoted: !item.upvoted 
            }
          : item
      )
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
      >
        {/* HERO HEADER */}
        <View style={styles.headerWrap}>
          <LinearGradient
            colors={["rgba(0, 0, 0, 0)", "rgba(0, 140, 255, 0.48)"]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.headerGradient}
          />
          {/* Background image - absolutely positioned and centered */}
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
        <View style={styles.cardsContainer}>
          {incidents.map((incident) => (
            <IncidentCard
              key={incident.id}
              title={incident.title}
              location={incident.location}
              image={incident.image}
              reports={incident.reports}
              upvotes={incident.upvotes}
              upvoted={incident.upvoted}
              age={incident.age}
              onUpvote={() => handleUpvote(incident.id)}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const CARD_RADIUS = 16;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F7FB",
  },
  scrollContainer: {
    paddingBottom: 120,
  },

  /** HEADER **/
  headerWrap: {
    width,
    height: 160,
    overflow: "hidden",
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#2549FF",
  },
  headerGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  headerLogoPattern: {
    position: "absolute",
    width: "100%",
    height: "100%",
    opacity: 0.5,
  },
  headerContent: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    gap: 4,
    zIndex: 1,
  },
  headerTitle: {
    fontSize: 37.4,
    fontFamily: "Figtree-SemiBold",
    fontWeight: "600",
    color: "#FFFFFF",
    letterSpacing: -1.122,
    textAlign: "center",
    width: 316,
  },
  headerSubtitle: {
    marginTop: 10,
    fontSize: 16,
    fontFamily: "Figtree-Medium",
    color: "#F0F0F0",
    letterSpacing: -0.48,
    textAlign: "center",
    width: 291,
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
    fontFamily: "Figtree-SemiBold",
    fontWeight: "600",
    fontSize: 24,
    color: "#111111",
    letterSpacing: -0.72,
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
    fontFamily: "Figtree-SemiBold",
    fontWeight: "600",
    fontSize: 12,
    color: "#484848",
    letterSpacing: -0.36,
  },

  /** CARDS **/
  cardsContainer: {
    paddingHorizontal: 16,
    gap: 16,
    marginTop: 16,
  },
});
