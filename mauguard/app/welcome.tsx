import React from "react";
import { View, Text, Image, TouchableOpacity, Dimensions, StatusBar, SafeAreaView } from "react-native";
import { useRouter } from "expo-router";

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
          width: width * 0.35,
          height: width * 0.35,
          resizeMode: "contain",
          marginBottom: 20,
        }}
      />
      <Text
        style={{
          fontSize: width * 0.08,
          fontWeight: "600",
          color: "#000",
          marginBottom: 60,
        }}
      >
        MauGuard
      </Text>

      <TouchableOpacity
        onPress={() => router.replace("/signup")}
        style={{
          backgroundColor: "#2563eb",
          width: width * 0.8,
          paddingVertical: 16,
          borderRadius: 30,
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <Text style={{ color: "#fff", fontSize: 16, fontWeight: "600" }}>
          Sign Up
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => router.replace("login")}
        style={{
          borderColor: "#2563eb",
          borderWidth: 1.5,
          width: width * 0.8,
          paddingVertical: 16,
          borderRadius: 30,
          alignItems: "center",
        }}
      >
        <Text style={{ color: "#2563eb", fontSize: 16, fontWeight: "600" }}>
          Log In
        </Text>
      </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
