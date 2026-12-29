
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
} from "react-native";
import { router } from "expo-router";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL } from "../config/api";
import { ImageBackground } from "react-native";

export default function Login() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  
const handleLogin = async () => {
  if (!email.trim() || !password.trim()) {
    Alert.alert("Missing Details", "Please enter your email and password.");
    return;
  }

  if (!email.includes("@")) {
    Alert.alert("Invalid Email", "Please enter a valid email address.");
    return;
  }

  try {
    const response = await fetch(`${API_URL}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: email.trim(),
        password,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      Alert.alert("Login Failed", data.message || "Please try again.");
      return;
    }

    await AsyncStorage.setItem("token", data.token);
    await AsyncStorage.setItem("user", JSON.stringify(data.user));

    router.replace("/dashboard");

  } catch (error) {
    console.log("Login error:", error);

    Alert.alert(
      "Connection Error",
      "Could not connect to the server. Please check your backend."
    );
  }
};


  return (
    <ImageBackground
  source={require("../../assets/images/bg1.png")}
  style={styles.background}
  resizeMode="cover"
>
  <View style={styles.overlay}>
    {/* Keep your existing login page content here */}
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        
  

        <View style={styles.header}>
          

          <Text style={styles.heading}>Welcome Back!</Text>

          <Text style={styles.subtitle}>
            Login to find your perfect place and people.
          </Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Email Address</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter your email"
            placeholderTextColor="#858BA3"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.label}>Password</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter your password"
            placeholderTextColor="#858BA3"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TouchableOpacity
            style={styles.loginButton}
            onPress={handleLogin}
          >
            <Text style={styles.loginButtonText}>Login</Text>
          </TouchableOpacity>

          <View style={styles.registerRow}>
            <Text style={styles.registerText}>
              Don't have an account?{" "}
            </Text>

            <TouchableOpacity
              onPress={() => router.push("/register")}
            >
              <Text style={styles.registerLink}>Create Account</Text>
            </TouchableOpacity>
          </View>
        </View>
         </ScrollView>
    </KeyboardAvoidingView>
        </View>
        </ImageBackground>
     
  );
}

const styles = StyleSheet.create({
  background: {
  flex: 1,
  width: "100%",
  height: "100%",
},

overlay: {
  flex: 1,
  
  justifyContent: "center",
  paddingHorizontal: 24,
},
  container: {
    flex: 1,
    
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 26,
    paddingVertical: 50,
  },
  header: {
    marginBottom: 38,
  },
  logo: {
    color: "#8B7CFF",
    fontSize: 30,
    fontWeight: "800",
    marginBottom: 35,
  },
  heading: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "700",
    marginBottom: 12,
  },
  subtitle: {
    color: "#A5ABC0",
    fontSize: 15,
    lineHeight: 23,
  },
  form: {
    width: "100%",
  },
  label: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 10,
    marginTop: 18,
  },
  input: {
    height: 56,
    backgroundColor: "#171E33",
    borderWidth: 1,
    borderColor: "#303954",
    borderRadius: 12,
    paddingHorizontal: 16,
    color: "#FFFFFF",
    fontSize: 15,
  },
  loginButton: {
    height: 56,
    backgroundColor: "#7465F5",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 32,
  },
  loginButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  registerRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 25,
    flexWrap: "wrap",
  },
  registerText: {
    color: "#A5ABC0",
    fontSize: 14,
  },
  registerLink: {
    color: "#9588FF",
    fontSize: 14,
    fontWeight: "700",
  },
});
