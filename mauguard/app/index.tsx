import React, { useEffect, useState } from "react";
import { View, Image, Text, StatusBar, SafeAreaView, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { Asset } from "expo-asset";

SplashScreen.preventAutoHideAsync();

// Preload all images
const imageAssets = [
  require("../assets/images/MauGuard.png"),
  require("../assets/images/onboarding1.png"),
  require("../assets/images/onboarding2.png"),
  require("../assets/images/onboarding3.png"),
  require("../assets/images/faultywire.png"),
  require("../assets/images/Group3.png"),
  require("../assets/navIcons/Home.png"),
  require("../assets/navIcons/Map.png"),
  require("../assets/navIcons/Snap.png"),
  require("../assets/navIcons/Reports.png"),
  require("../assets/navIcons/Profile.png"),
];

async function cacheImages(images: any[]) {
  const cachePromises = images.map((image) => {
    return Asset.fromModule(image).downloadAsync();
  });
  return Promise.all(cachePromises);
}

export default function Splash() {
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    async function loadResourcesAndNavigate() {
      try {
        // Preload all images
        await cacheImages(imageAssets);
        
        // Mark as ready
        setIsReady(true);
        
        // Small delay to show the splash
        await new Promise((resolve) => setTimeout(resolve, 1000));
        
        // Hide splash and navigate
        await SplashScreen.hideAsync();
        router.replace("/onboarding/step1");
      } catch (error) {
        console.warn("Error loading assets:", error);
        // Still navigate even if preloading fails
        await SplashScreen.hideAsync();
        router.replace("/onboarding/step1");
      }
    }

    loadResourcesAndNavigate();
  }, []);

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: "#fff",
      }}
    >
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
      <Image
        source={require("../assets/images/MauGuard.png")}
        style={{ width: 140, height: 140, resizeMode: "contain", marginBottom: 20 }}
      />
      
      {/* Loading indicator */}
      {!isReady && (
        <ActivityIndicator size="large" color="#2563eb" />
      )}
      
      </View>
    </SafeAreaView>
  );
}
