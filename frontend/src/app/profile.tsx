
import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";

import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { File } from "expo-file-system";

import BottomNav from "../components/ui/BottomNav";
import { API_URL } from "../config/api";

type User = {
  id?: string;
  _id?: string;
  fullName?: string;
  email?: string;
  profileImage?: string;
};

export default function Profile() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const loadProfile = async () => {
    try {
      const token = await AsyncStorage.getItem("token");

      if (!token) {
        router.replace("/login");
        return;
      }

      const response = await fetch(`${API_URL}/api/auth/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load profile.");
      }

      setUser(data.user);

      await AsyncStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );
    } catch (error) {
      Alert.alert(
        "Profile error",
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [])
  );

  const chooseProfileImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission required",
          "Please allow gallery access to choose a profile photo."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (result.canceled || !result.assets?.length) {
        return;
      }

      await uploadProfileImage(result.assets[0].uri);
    } catch (error) {
      Alert.alert("Error", "Could not select the image.");
    }
  };

  const uploadProfileImage = async (uri: string) => {
    try {
      setUploading(true);

      const token = await AsyncStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in again.");
      }

      const formData = new FormData();
      const file = new File(uri);

      formData.append("profileImage", file);

      const response = await fetch(
        `${API_URL}/api/auth/profile-image`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Image upload failed.");
      }

      setUser(data.user);

      await AsyncStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

      Alert.alert("Success", "Your profile photo has been updated.");
    } catch (error) {
      Alert.alert(
        "Upload failed",
        error instanceof Error ? error.message : "Could not upload image."
      );
    } finally {
      setUploading(false);
    }
  };

  const logout = () => {
    Alert.alert(
      "Log out",
      "Are you sure you want to log out?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Log out",
          style: "destructive",
          onPress: async () => {
            await AsyncStorage.multiRemove(["token", "user"]);
            setUser(null);
            router.replace("/login");
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#9588FF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={styles.heading}>My Profile</Text>

        <View style={styles.profileCard}>
          <TouchableOpacity
            style={styles.avatarContainer}
            onPress={chooseProfileImage}
            disabled={uploading}
            activeOpacity={0.8}
          >
            {user?.profileImage ? (
              <Image
                source={{ uri: user.profileImage }}
                style={styles.avatar}
              />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Ionicons
                  name="person"
                  size={48}
                  color="#9588FF"
                />
              </View>
            )}

            <View style={styles.cameraButton}>
              <Ionicons
                name="camera"
                size={17}
                color="#FFFFFF"
              />
            </View>
          </TouchableOpacity>

          {uploading && (
            <ActivityIndicator
              color="#9588FF"
              style={styles.uploadLoader}
            />
          )}

          <Text style={styles.name}>
            {user?.fullName || "Roomie User"}
          </Text>

          <Text style={styles.email}>
            {user?.email || ""}
          </Text>

          <TouchableOpacity
            style={styles.changePhotoButton}
            onPress={chooseProfileImage}
            disabled={uploading}
          >
            <Ionicons
              name="camera-outline"
              size={18}
              color="#A99BFF"
            />
            <Text style={styles.changePhotoText}>
              {uploading ? "Uploading..." : "Change profile photo"}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Account</Text>

        <View style={styles.optionsCard}>
          <View style={styles.option}>
            <View style={styles.optionIcon}>
              <Ionicons
                name="person-outline"
                size={21}
                color="#9588FF"
              />
            </View>

            <View style={styles.optionContent}>
              <Text style={styles.optionTitle}>Full Name</Text>
              <Text style={styles.optionValue}>
                {user?.fullName || "Not available"}
              </Text>
            </View>
          </View>

          <View style={styles.separator} />

          <View style={styles.option}>
            <View style={styles.optionIcon}>
              <Ionicons
                name="mail-outline"
                size={21}
                color="#9588FF"
              />
            </View>

            <View style={styles.optionContent}>
              <Text style={styles.optionTitle}>Email Address</Text>
              <Text style={styles.optionValue}>
                {user?.email || "Not available"}
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Settings</Text>

        <View style={styles.optionsCard}>
          

          <View style={styles.separator} />

          <TouchableOpacity
            style={styles.option}
            onPress={logout}
          >
            <View style={styles.optionIcon}>
              <Ionicons
                name="log-out-outline"
                size={21}
                color="#FF7777"
              />
            </View>

            <View style={styles.optionContent}>
              <Text style={styles.logoutText}>Log Out</Text>
              <Text style={styles.optionSubtitle}>
                Sign out of your Roomie account
              </Text>
            </View>

            <Ionicons
              name="chevron-forward"
              size={20}
              color="#9299AC"
            />
          </TouchableOpacity>
        </View>

        <Text style={styles.version}>ROOMIE · Find. Connect. Live.</Text>
      </ScrollView>

      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0B1020",
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#0B1020",
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 30,
  },
  heading: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "700",
    marginBottom: 25,
  },
  profileCard: {
    backgroundColor: "#171E33",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#303954",
    padding: 25,
    alignItems: "center",
  },
  avatarContainer: {
    position: "relative",
    marginBottom: 15,
  },
  avatar: {
    width: 105,
    height: 105,
    borderRadius: 53,
    backgroundColor: "#25204A",
  },
  avatarPlaceholder: {
    width: 105,
    height: 105,
    borderRadius: 53,
    backgroundColor: "#25204A",
    alignItems: "center",
    justifyContent: "center",
  },
  cameraButton: {
    position: "absolute",
    right: 0,
    bottom: 0,
    backgroundColor: "#7465F5",
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#171E33",
  },
  uploadLoader: {
    marginBottom: 10,
  },
  name: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "700",
  },
  email: {
    color: "#9299AC",
    fontSize: 14,
    marginTop: 6,
  },
  changePhotoButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 18,
    paddingVertical: 10,
    paddingHorizontal: 15,
    backgroundColor: "#25204A",
    borderRadius: 12,
  },
  changePhotoText: {
    color: "#A99BFF",
    fontSize: 13,
    fontWeight: "600",
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
    marginTop: 28,
    marginBottom: 13,
  },
  optionsCard: {
    backgroundColor: "#171E33",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#303954",
    paddingHorizontal: 15,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    gap: 13,
  },
  optionIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "#25204A",
    alignItems: "center",
    justifyContent: "center",
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
  optionValue: {
    color: "#9299AC",
    fontSize: 13,
    marginTop: 4,
  },
  optionSubtitle: {
    color: "#9299AC",
    fontSize: 12,
    marginTop: 4,
  },
  logoutText: {
    color: "#FF7777",
    fontSize: 15,
    fontWeight: "600",
  },
  separator: {
    height: 1,
    backgroundColor: "#303954",
  },
  version: {
    textAlign: "center",
    color: "#626B83",
    fontSize: 12,
    marginTop: 30,
  },
});
