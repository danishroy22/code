import React, { useEffect, useRef } from "react";
import { View, Text, Image, TouchableOpacity, Dimensions, StatusBar, SafeAreaView, Animated } from "react-native";
import { useRouter } from "expo-router";
import { typography, buttons } from "../../constants/styles";
import Button from "../../components/Button";

export default function Step1() {
  const router = useRouter();
  const { width, height } = Dimensions.get("window");
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const translateYAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    // Animated sequence: fade in, scale up, and slide up
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(translateYAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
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
          alignItems: "center",
          justifyContent: "space-between",
          paddingVertical: height * 0.08,
          paddingHorizontal: 24,
        }}
      >
      <View>
        <Text
          style={{
            ...typography.onboardingTitle,
            marginBottom: 12,
            paddingHorizontal: 15,
          }}
        >
          Help improve your local infrastructure
        </Text>

        <Text
          style={{
            ...typography.onboardingDescription,
            marginBottom: 30,
            paddingHorizontal: 25,
          }}
        >
          MauGuard is the app for citizens designed to report all local
          incidents to proper authorities for faster reparation.
        </Text>
      </View>

      <Animated.Image
        source={require("../../assets/images/onboarding1.png")}
        style={{
          width: width * 0.9,
          height: height * 0.45,
          resizeMode: "contain",
          opacity: fadeAnim,
          transform: [
            { scale: scaleAnim },
            { translateY: translateYAnim },
          ],
        }}
      />

      <Button
        variant="primary"
        onPress={() => router.push("/onboarding/step2")}
      >
        Next
      </Button>
      </View>
    </SafeAreaView>
  );
}
