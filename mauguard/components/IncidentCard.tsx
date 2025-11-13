import React from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import AnimatedNumber from "./AnimatedNumber";

type IncidentCardProps = {
  title: string;
  location: string;
  image: any;
  reports: number;
  upvotes: number;
  upvoted: boolean;
  age: string;
  onUpvote: () => void;
  priorityLevel?: 'Low' | 'Medium' | 'High';
  priorityScore?: number;
};

export default function IncidentCard({
  title,
  location,
  image,
  reports,
  upvotes,
  upvoted,
  age,
  onUpvote,
  priorityLevel,
  priorityScore,
}: IncidentCardProps) {
  const handleUpvotePress = () => {
    // Subtle haptic feedback like Instagram
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onUpvote();
  };

  const getPriorityColor = () => {
    if (!priorityLevel) return '#1BFF52';
    if (priorityLevel === 'High') return '#FF0000';
    if (priorityLevel === 'Medium') return '#F0FF1D';
    return '#1BFF52';
  };

  return (
    <View style={styles.card}>
      {/* Image */}
      <View style={styles.imageContainer}>
        <Image source={image} style={styles.image} resizeMode="cover" />
        
        {/* Priority Badge */}
        {priorityLevel && (
          <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor() }]}>
            <Text style={styles.priorityText}>
              {priorityLevel} {priorityScore ? `(${priorityScore.toFixed(1)})` : ''}
            </Text>
          </View>
        )}
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Left side - Info */}
        <View style={styles.leftContent}>
          {/* Title and Age */}
          <View style={styles.titleSection}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.age}>{age}</Text>
          </View>

          {/* Location and Reports */}
          <View style={styles.metaSection}>
            {/* Location */}
            <View style={styles.metaRow}>
              <Image 
                source={require("../assets/icons/locationMark.png")} 
                style={styles.icon}
                resizeMode="contain"
              />
              <Text style={styles.metaText}>{location}</Text>
            </View>

            {/* Reports */}
            <View style={styles.metaRow}>
              <Image 
                source={require("../assets/icons/Reports.png")} 
                style={styles.icon}
                resizeMode="contain"
              />
              <Text style={styles.metaText}>{reports} Reports</Text>
            </View>
          </View>
        </View>

        {/* Right side - Upvote button */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleUpvotePress}
          style={[styles.upvoteButton, !upvoted && styles.upvoteButtonInactive]}
        >
          <View style={styles.upvoteIconContainer}>
            <Ionicons name="arrow-up" size={20} color={upvoted ? "#FFFFFF" : "#2549FF"} />
          </View>
          <AnimatedNumber 
            value={upvotes} 
            style={[styles.upvoteCount, !upvoted && styles.upvoteCountInactive]}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E0DCDC",
    overflow: "hidden",
  },
  imageContainer: {
    width: "100%",
    height: 172,
    backgroundColor: "#AEAEAE",
    borderRadius: 8,
    overflow: "hidden",
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  priorityBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  priorityText: {
    fontFamily: "Figtree-SemiBold",
    fontWeight: "600",
    fontSize: 12,
    color: "#111111",
    letterSpacing: -0.36,
  },
  content: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 19,
    paddingBottom: 18,
  },
  leftContent: {
    flex: 1,
    gap: 19,
  },
  titleSection: {
    gap: 1,
  },
  title: {
    fontFamily: "Figtree-SemiBold",
    fontWeight: "600",
    fontSize: 20,
    color: "#111111",
    letterSpacing: -0.6,
  },
  age: {
    fontFamily: "Figtree-Medium",
    fontWeight: "500",
    fontSize: 12,
    color: "#737373",
    letterSpacing: -0.36,
  },
  metaSection: {
    gap: 6,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  icon: {
    width: 16,
    height: 16,
  },
  metaText: {
    fontFamily: "Figtree-Medium",
    fontWeight: "500",
    fontSize: 14,
    color: "#111111",
    letterSpacing: -0.42,
  },
  upvoteButton: {
    backgroundColor: "#2549FF",
    borderRadius: 8,
    padding: 8,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  upvoteButtonInactive: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E0DCDC",
  },
  upvoteIconContainer: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  upvoteCount: {
    fontFamily: "Figtree-Medium",
    fontWeight: "500",
    fontSize: 14,
    color: "#FFFFFF",
    letterSpacing: -0.42,
    textAlign: "center",
  },
  upvoteCountInactive: {
    color: "#2549FF",
  },
});
