
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";

import FormField from "../components/ui/FormField";
import { formStyles as s } from "../components/ui/FormStyles";
import { discoveryApi } from "../config/discoveryApi";
import { File } from "expo-file-system";

export default function CreateRoommate() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [about, setAbout] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [city, setCity] = useState("");
  const [budget, setBudget] = useState("");
  const [lifestyle, setLifestyle] = useState("");
  const [loading, setLoading] = useState(false);

  const [profileImage, setProfileImage] =
    useState<ImagePicker.ImagePickerAsset | null>(null);

  useEffect(() => {
    const loadName = async () => {
      try {
        const stored = await AsyncStorage.getItem("user");

        if (stored) {
          setName(JSON.parse(stored).fullName || "");
        }
      } catch (error) {
        console.log(error);
      }
    };

    loadName();
  }, []);

  // Select profile photo
  const pickImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission Required",
          "Please allow gallery access to select a profile photo."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets.length > 0) {
        setProfileImage(result.assets[0]);
      }
    } catch (error) {
      Alert.alert("Error", "Could not open your photo gallery.");
    }
  };

  // Create roommate profile
  const handleCreate = async () => {
    if (
      !name.trim() ||
      !about.trim() ||
      !city.trim() ||
      !gender ||
      !lifestyle ||
      !age ||
      !budget
    ) {
      Alert.alert("Missing Details", "Please fill in all fields.");
      return;
    }

    if (
      !Number.isInteger(Number(age)) ||
      Number(age) < 18 ||
      !Number.isFinite(Number(budget)) ||
      Number(budget) <= 0
    ) {
      Alert.alert("Invalid Details", "Check your age and budget.");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();

      formData.append("name", name.trim());
      formData.append("about", about.trim());
      formData.append("age", String(Number(age)));
      formData.append("gender", gender);
      formData.append("city", city.trim());
      formData.append("budget", String(Number(budget)));
      formData.append("lifestyle", lifestyle);

      // Attach selected photo
     if (profileImage) {
  const file = new File(profileImage.uri);
  formData.append("profileImage", file);
}

      await discoveryApi("roommates", formData);

      Alert.alert(
        "Success",
        "Your roommate profile has been created!",
        [
          {
            text: "OK",
            onPress: () => router.replace("/find-roommate"),
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={s.container}>
      <ScrollView
        contentContainerStyle={s.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={s.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons
              name="arrow-back"
              size={25}
              color="#FFFFFF"
            />
          </TouchableOpacity>

          <Text style={s.heading}>Create Roommate Profile</Text>
        </View>

        <Text style={s.subtitle}>
          Tell us about yourself.
        </Text>

        {/* Profile photo upload */}
        <View style={styles.photoSection}>
          <TouchableOpacity
            style={styles.photoContainer}
            onPress={pickImage}
            activeOpacity={0.8}
          >
            {profileImage ? (
              <Image
                source={{ uri: profileImage.uri }}
                style={styles.profilePhoto}
              />
            ) : (
              <View style={styles.photoPlaceholder}>
                <Ionicons
                  name="person"
                  size={48}
                  color="#9588FF"
                />
              </View>
            )}

            <View style={styles.cameraIcon}>
              <Ionicons
                name="camera"
                size={19}
                color="#FFFFFF"
              />
            </View>
          </TouchableOpacity>

          <Text style={styles.photoTitle}>
            Add Profile Photo
          </Text>

          <Text style={styles.photoSubtitle}>
            Upload a clear photo of yourself
          </Text>

          <TouchableOpacity
            style={styles.uploadButton}
            onPress={pickImage}
          >
            <Ionicons
              name="image-outline"
              size={18}
              color="#A99BFF"
            />
            <Text style={styles.uploadButtonText}>
              {profileImage ? "Change Photo" : "Choose Photo"}
            </Text>
          </TouchableOpacity>

          {profileImage && (
            <TouchableOpacity
              onPress={() => setProfileImage(null)}
              style={styles.removeButton}
            >
              <Text style={styles.removeButtonText}>
                Remove Photo
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <FormField
          label="Full Name"
          value={name}
          onChange={setName}
          placeholder="Enter your name"
        />

        <FormField
          label="About Me"
          value={about}
          onChange={setAbout}
          placeholder="Write a short introduction"
          multiline
        />

        <FormField
          label="Age"
          value={age}
          onChange={setAge}
          placeholder="Enter your age"
          numeric
        />

        <Text style={s.label}>Gender</Text>

        <View style={s.options}>
          {["Female", "Male", "Other"].map((item) => (
            <TouchableOpacity
              key={item}
              style={[s.chip, gender === item && s.selected]}
              onPress={() => setGender(item)}
            >
              <Text style={s.chipText}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <FormField
          label="City"
          value={city}
          onChange={setCity}
          placeholder="e.g. Pune"
        />

        <FormField
          label="Monthly Budget (₹)"
          value={budget}
          onChange={setBudget}
          placeholder="e.g. 12000"
          numeric
        />

        <Text style={s.label}>Lifestyle</Text>

        <View style={s.options}>
          {["Student", "Working", "Hybrid"].map((item) => (
            <TouchableOpacity
              key={item}
              style={[s.chip, lifestyle === item && s.selected]}
              onPress={() => setLifestyle(item)}
            >
              <Text style={s.chipText}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={s.button}
          onPress={handleCreate}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={s.buttonText}>
              Create Profile
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  photoSection: {
    alignItems: "center",
    marginBottom: 25,
    marginTop: 10,
  },

  photoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    position: "relative",
    marginBottom: 12,
  },

  profilePhoto: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    borderColor: "#9588FF",
  },

  photoPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#25204A",
    borderWidth: 2,
    borderColor: "#7465F5",
    alignItems: "center",
    justifyContent: "center",
  },

  cameraIcon: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#7465F5",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#0B1020",
  },

  photoTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    marginTop: 5,
  },

  photoSubtitle: {
    color: "#9299AC",
    fontSize: 13,
    marginTop: 5,
  },

  uploadButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#25204A",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 14,
  },

  uploadButtonText: {
    color: "#A99BFF",
    fontSize: 14,
    fontWeight: "600",
  },

  removeButton: {
    marginTop: 10,
    padding: 5,
  },

  removeButtonText: {
    color: "#F08080",
    fontSize: 13,
  },
});
