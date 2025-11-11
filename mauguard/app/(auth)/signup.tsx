import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  SafeAreaView,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function Signup() {
  const router = useRouter();
  const { width } = Dimensions.get("window");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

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
          paddingHorizontal: 28,
          paddingTop: 40,
        }}
      >
      {/* Small Logo */}
      <Image
        source={require("../../assets/images/MauGuard.png")}
        style={{
          width: 45,
          height: 45,
          resizeMode: "contain",
          marginBottom: 25,
        }}
      />

      <Text
        style={{
          fontSize: 32,
          fontFamily: "Figtree-SemiBold",
          fontWeight: "600",
          color: "#111111",
          letterSpacing: -0.96,
          marginBottom: 40,
        }}
      >
        Sign Up
      </Text>

      {/* Name Input */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          borderWidth: 1,
          borderColor: "#ddd",
          borderRadius: 10,
          paddingHorizontal: 12,
          marginBottom: 18,
        }}
      >
        <Ionicons name="person-outline" size={20} color="#555" />
        <TextInput
          placeholder="Name"
          placeholderTextColor="#8D8D8D"
          value={name}
          onChangeText={setName}
          style={{ flex: 1, padding: 12, fontSize: 16, fontFamily: "Figtree-Medium", letterSpacing: -0.32 }}
        />
      </View>

      {/* Email Input */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          borderWidth: 1,
          borderColor: "#ddd",
          borderRadius: 10,
          paddingHorizontal: 12,
          marginBottom: 18,
        }}
      >
        <Ionicons name="mail-outline" size={20} color="#555" />
        <TextInput
          placeholder="Email"
          placeholderTextColor="#8D8D8D"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
          style={{ flex: 1, padding: 12, fontSize: 16, fontFamily: "Figtree-Medium", letterSpacing: -0.32 }}
        />
      </View>

      {/* Password Input */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          borderWidth: 1,
          borderColor: "#ddd",
          borderRadius: 10,
          paddingHorizontal: 12,
          marginBottom: 40,
        }}
      >
        <Ionicons name="lock-closed-outline" size={20} color="#555" />
        <TextInput
          placeholder="Password"
          placeholderTextColor="#8D8D8D"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          style={{ flex: 1, padding: 12, fontSize: 16, fontFamily: "Figtree-Medium", letterSpacing: -0.32 }}
        />
      </View>

      {/* Button */}
      <TouchableOpacity
        onPress={() => router.push("/login")}
        style={{
          borderColor: "#2563eb",
          borderWidth: 1.5,
          borderRadius: 30,
          paddingVertical: 16,
          alignItems: "center",
        }}
      >
        <Text style={{ color: "#2563eb", fontSize: 16, fontWeight: "600" }}>
          Create my Account
        </Text>
      </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
