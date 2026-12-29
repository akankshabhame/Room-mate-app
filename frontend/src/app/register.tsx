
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
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL } from "../config/api";
import { ImageBackground } from "react-native";

export default function Register() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

 
const handleRegister = async () => {
  if (!fullName.trim() || !email.trim() || !password.trim()) {
    Alert.alert("Missing Details", "Please fill in all fields.");
    return;
  }

  if (!email.includes("@")) {
    Alert.alert("Invalid Email", "Please enter a valid email.");
    return;
  }

  if (password.length < 6) {
    Alert.alert(
      "Weak Password",
      "Password must be at least 6 characters."
    );
    return;
  }

  try {
    const response = await fetch(`${API_URL}/api/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        fullName,
        email: email.trim(),
        password,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      Alert.alert(
        "Registration Failed",
        data.message || "Please try again."
      );
      return;
    }

    await AsyncStorage.setItem("token", data.token);
    await AsyncStorage.setItem("user", JSON.stringify(data.user));

    router.replace("/dashboard");

  } catch (error) {
    console.log("Registration error:", error);

    Alert.alert(
      "Connection Error",
      "Could not connect to the server. Please try again."
    );
  }
};


  return (
    <ImageBackground
  source={require("../../assets/images/bg2.png")}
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
          
          <Text style={styles.heading}>Create Account</Text>
          
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Full Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your full name"
            placeholderTextColor="#858BA3"
            value={fullName}
            onChangeText={setFullName}
            autoCapitalize="words"
          />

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
            placeholder="Create a password"
            placeholderTextColor="#858BA3"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TouchableOpacity
            style={styles.createButton}
            onPress={handleRegister}
          >
            <Text style={styles.createButtonText}>Create Account</Text>
          </TouchableOpacity>

          <View style={styles.loginRow}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => router.push("/login")}>
              <Text style={styles.loginLink}>Login</Text>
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
  createButton: {
    height: 56,
    backgroundColor: "#7465F5",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 32,
  },
  createButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  loginRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 25,
  },
  loginText: {
    color: "#A5ABC0",
    fontSize: 14,
  },
  loginLink: {
    color: "#9588FF",
    fontSize: 14,
    fontWeight: "700",
  },
});
