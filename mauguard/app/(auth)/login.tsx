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
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../../lib/supabase";

export default function Login() {
  const router = useRouter();
  const { width } = Dimensions.get("window");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Missing fields", "Please enter both email and password.");
      return;
    }
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setLoading(false);

    if (error) {
      Alert.alert("Login Failed", error.message);
    } else {
      // Wait a moment for auth state to propagate
      await new Promise(resolve => setTimeout(resolve, 500));
      router.replace("/(main)/(tabs)/home");
    }
  };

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
          Log In
        </Text>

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
            style={{
              flex: 1,
              padding: 12,
              fontSize: 16,
              fontFamily: "Figtree-Medium",
              letterSpacing: -0.32,
            }}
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
            style={{
              flex: 1,
              padding: 12,
              fontSize: 16,
              fontFamily: "Figtree-Medium",
              letterSpacing: -0.32,
            }}
          />
        </View>

        {/* Button */}
        <TouchableOpacity
          onPress={handleLogin}
          disabled={loading}
          style={{
            borderColor: "#2B3150",
            borderWidth: 1.5,
            borderRadius: 30,
            paddingVertical: 16,
            alignItems: "center",
            opacity: loading ? 0.6 : 1,
          }}
        >
          <Text style={{ color: "#2B3150", fontSize: 16, fontWeight: "600" }}>
            {loading ? "Logging in..." : "Log In"}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
