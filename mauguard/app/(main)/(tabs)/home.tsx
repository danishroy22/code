import React, { useState, useEffect } from "react";
import {
  ScrollView,
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
  StatusBar,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import IncidentCard from "../../../components/IncidentCard";
import { getIncidents, upvoteIncident, Incident as SupabaseIncident } from "../../../lib/incidentService";
import { useAuth } from "../../../lib/AuthContext";

const { width } = Dimensions.get("window");

type Incident = {
  id: string;
  title: string;
  location: string;
  image: any;
  reports: number;
  upvotes: number;
  upvoted: boolean;
  age: string;
  priorityLevel?: 'Low' | 'Medium' | 'High';
  priorityScore?: number;
};

function calculateAge(reportDate: string): string {
  const now = new Date();
  const date = new Date(reportDate);
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "1 day old";
  return `${diffDays} days old`;
}

export default function Home() {
  const auth = useAuth();
  const { user } = auth;
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Get display name from user metadata or email
  const displayName = user?.user_metadata?.display_name 
    || user?.user_metadata?.full_name 
    || user?.user_metadata?.name
    || user?.email?.split('@')[0] 
    || 'User';

  // Debug logging
  useEffect(() => {
    console.log("User object in home:", user);
    console.log("User metadata:", user?.user_metadata);
    console.log("Display name resolved to:", displayName);
  }, [user]);

  useEffect(() => {
    console.log("Auth user updated:", user ? user.id : "NO USER");
    loadIncidents();
  }, [user?.id]);

  const loadIncidents = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getIncidents(user?.id);
      const transformed = data.map(incident => ({
        id: incident.id,
        title: incident.title,
        location: incident.address,
        image: incident.thumbnail 
          ? { uri: incident.thumbnail }
          : require("../../../assets/images/faultywire.png"),
        reports: incident.number_of_reports,
        upvotes: incident.no_of_upvotes,
        upvoted: incident.upvoted || false,
        age: calculateAge(incident.report_date),
        priorityLevel: incident.priorityLevel,
        priorityScore: incident.priorityScore,
      }));
      setIncidents(transformed);
    } catch (err) {
      console.error("Failed to load incidents:", err);
      setError("Failed to load incidents");
    } finally {
      setLoading(false);
    }
  };

  const handleUpvote = async (id: string) => {
    const incident = incidents.find(i => i.id === id);
    
    // If already upvoted, show message
    if (incident?.upvoted) {
      Alert.alert("Already Upvoted", "You have already upvoted this incident");
      return;
    }

    // If no user yet, don't proceed silently
    if (!user || !user.id) {
      return;
    }

    try {
      const success = await upvoteIncident(user.id, id);
      if (success) {
        setIncidents(prev =>
          prev.map(item =>
            item.id === id
              ? { 
                  ...item, 
                  upvotes: item.upvotes + 1, 
                  upvoted: true 
                }
              : item
          )
        );
      }
    } catch (err) {
      console.error("Failed to upvote:", err);
    }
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
            colors={["rgba(0, 0, 0, 0)", "rgba(43, 49, 80, 0.48)"]}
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
            <Text style={styles.headerTitle}>Welcome, {displayName}</Text>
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

        {/* Loading state */}
        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2B3150" />
            <Text style={styles.loadingText}>Loading incidents...</Text>
          </View>
        )}

        {/* Error state */}
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={loadIncidents} style={styles.retryButton}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Empty state */}
        {!loading && !error && incidents.length === 0 && (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No incidents reported yet</Text>
          </View>
        )}

        {/* Cards */}
        {!loading && !error && incidents.length > 0 && (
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
                priorityLevel={incident.priorityLevel}
                priorityScore={incident.priorityScore}
              />
            ))}
          </View>
        )}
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
    backgroundColor: "#2B3150",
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
  loadingContainer: {
    marginTop: 40,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 12,
    fontFamily: "Figtree-Medium",
    fontSize: 14,
    color: "#666666",
  },
  errorContainer: {
    marginTop: 40,
    marginHorizontal: 20,
    padding: 16,
    backgroundColor: "#FFE5E5",
    borderRadius: 12,
    alignItems: "center",
  },
  errorText: {
    fontFamily: "Figtree-Medium",
    fontSize: 14,
    color: "#D32F2F",
    marginBottom: 12,
  },
  retryButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    backgroundColor: "#D32F2F",
    borderRadius: 8,
  },
  retryText: {
    fontFamily: "Figtree-SemiBold",
    fontSize: 12,
    color: "#FFFFFF",
  },
  emptyContainer: {
    marginTop: 60,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    fontFamily: "Figtree-Medium",
    fontSize: 14,
    color: "#999999",
  },
});
