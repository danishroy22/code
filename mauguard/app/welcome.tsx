import React from "react";
import { View, Text, Image, TouchableOpacity, Dimensions, StatusBar, SafeAreaView } from "react-native";
import { useRouter } from "expo-router";
import Button from "../components/Button";
import { typography } from "../constants/styles";

export default function Auth() {
  const router = useRouter();
  const { width } = Dimensions.get("window");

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
          justifyContent: "center",
          paddingHorizontal: 24,
        }}
      >
      <Image
        source={require("../assets/images/MauGuard.png")}
        style={{
          width: 140,
          height: 140,
          resizeMode: "contain",
          marginBottom: 20,
        }}
      />
      <Text
        style={{
          fontSize: 37.4,
          fontFamily: "Figtree-SemiBold",
          fontWeight: "600",
          color: "#111111",
          letterSpacing: -1.122,
          marginBottom: 60,
        }}
      >
        MauGuard
      </Text>

      <Button
        variant="primary"
        onPress={() => router.push("/(auth)/signup")}
        style={{ marginBottom: 16 }}
      >
        Sign Up
      </Button>

      <Button
        variant="secondary"
        onPress={() => router.push("/(auth)/login")}
      >
        Log In
      </Button>
      </View>
    </SafeAreaView>
  );
}
