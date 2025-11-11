import React from "react";
import { Tabs } from "expo-router";
import { View, Text } from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const ACTIVE = "#2563eb";
const INACTIVE = "#111";

const Label = ({ name, focused }: { name: string; focused: boolean }) => (
  <Text numberOfLines={1} style={{ fontSize: 12, color: focused ? ACTIVE : INACTIVE, marginTop: 4, textAlign: "center", width: 60 }}>
    {name}
  </Text>
);

export default function Layout() {
  const insets = useSafeAreaInsets();
  const height = 64 + Math.max(insets.bottom, 60); 
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarItemStyle: { paddingVertical: 2 },
        tabBarStyle: {
          backgroundColor: "#fff",
          height,
          paddingTop: 15,
          paddingBottom: Math.max(insets.bottom, 10),
          borderTopWidth: 0,
          elevation: 12,
          shadowColor: "#000",
          shadowOpacity: 0.08,
          shadowOffset: { width: 0, height: -4 },
          shadowRadius: 8,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          tabBarIcon: ({ focused }) => (
            <View style={{ alignItems: "center" }}>
              <Ionicons name={focused ? "home" : "home-outline"} size={26} color={focused ? ACTIVE : INACTIVE} />
              <Label name="Home" focused={focused} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          tabBarIcon: ({ focused }) => (
            <View style={{ alignItems: "center" }}>
              <Ionicons name={focused ? "location" : "location-outline"} size={26} color={focused ? ACTIVE : INACTIVE} />
              <Label name="Map" focused={focused} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="scan"
        options={{
          tabBarIcon: ({ focused }) => (
            <View style={{ alignItems: "center" }}>
              <MaterialCommunityIcons name="camera-iris" size={26} color={focused ? ACTIVE : INACTIVE} />
              <Label name="Snap" focused={focused} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="reports"
        options={{
          tabBarIcon: ({ focused }) => (
            <View style={{ alignItems: "center" }}>
              <Ionicons name={focused ? "refresh-circle" : "refresh-circle-outline"} size={26} color={focused ? ACTIVE : INACTIVE} />
              <Label name="Reports" focused={focused} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ focused }) => (
            <View style={{ alignItems: "center" }}>
              <Ionicons name={focused ? "person" : "person-outline"} size={26} color={focused ? ACTIVE : INACTIVE} />
              <Label name="Profile" focused={focused} />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}
