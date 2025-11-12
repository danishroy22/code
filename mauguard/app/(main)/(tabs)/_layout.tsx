import React from "react";
import { Tabs } from "expo-router";
import { View, Text, Image, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const ACTIVE = "#2B3150";
const INACTIVE = "#111111";

const TabIcon = ({ name, focused, iconSource }: { name: string; focused: boolean; iconSource: any }) => (
  <View style={{ alignItems: "center", gap: 2, minWidth: 60 }}>
    <Image 
      source={iconSource} 
      style={{ 
        width: 38, 
        height: 38,
        tintColor: focused ? ACTIVE : INACTIVE 
      }} 
      resizeMode="contain"
    />
    <Text 
      numberOfLines={1}
      ellipsizeMode="clip"
      style={{ 
        fontSize: 10, 
        color: focused ? ACTIVE : INACTIVE,
        fontWeight: "700",
        letterSpacing: -0.2,
        textAlign: "center",
        width: 60
      }}
    >
      {name}
    </Text>
  </View>
);

export default function Layout() {
  const insets = useSafeAreaInsets();
  
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarItemStyle: {
          paddingVertical: 0,
        },
        tabBarStyle: {
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: "#FFFFFF",
          height: 58 + insets.bottom,
          paddingTop: 28,
          paddingBottom: insets.bottom,
          paddingHorizontal: 16,
          borderTopWidth: 1,
          borderTopColor: "#E5E5E5",
          elevation: 0,
          shadowOpacity: 0,
          flexDirection: 'row',
          justifyContent: 'space-around',
          alignItems: 'center',
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon 
              name="Home" 
              focused={focused} 
              iconSource={require("../../../assets/navIcons/Home.png")}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon 
              name="Map" 
              focused={focused} 
              iconSource={require("../../../assets/navIcons/Map.png")}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="scan"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon 
              name="Snap" 
              focused={focused} 
              iconSource={require("../../../assets/navIcons/Snap.png")}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="reports"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon 
              name="Reports" 
              focused={focused} 
              iconSource={require("../../../assets/navIcons/Reports.png")}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon 
              name="Profile" 
              focused={focused} 
              iconSource={require("../../../assets/navIcons/Profile.png")}
            />
          ),
        }}
      />
    </Tabs>
  );
}
