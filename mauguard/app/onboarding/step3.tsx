import React from "react";
import { View, Text, Image, TouchableOpacity, Dimensions, StatusBar, SafeAreaView } from "react-native";
import { useRouter } from "expo-router";

export default function Step3() {
  const router = useRouter();
  const { width, height } = Dimensions.get("window");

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
            fontSize: width * 0.07,
            fontWeight: "700",
            textAlign: "center",
            color: "#000",
            marginBottom: 12,
          }}
        >
          Bump up Reports
        </Text>

        <Text
          style={{
            fontSize: width * 0.04,
            color: "#555",
            textAlign: "center",
            lineHeight: 22,
            marginBottom: 30,
          }}
        >
          Browse through our voting tab and help draw more importance to issues
          near you by upvoting.
        </Text>
      </View>

      <Image
        source={require("../../assets/images/onboarding3.png")}
        style={{
          width: width * 0.9,
          height: height * 0.45,
          resizeMode: "contain",
        }}
      />

      <TouchableOpacity
  onPress={() => router.replace("/welcome")}
  style={{
    backgroundColor: "#2563eb",
    paddingVertical: 16,
    width: width * 0.8,
    borderRadius: 30,
    alignItems: "center",
  }}
>
  <Text style={{ color: "#fff", fontSize: 17, fontWeight: "600" }}>
    Get Started
  </Text>
</TouchableOpacity>

      </View>
    </SafeAreaView>
  );
}
