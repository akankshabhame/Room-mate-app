
import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";

import FormField from "../components/ui/FormField";
import { formStyles as s } from "../components/ui/FormStyles";
import { discoveryApi } from "../config/discoveryApi";
import { File } from "expo-file-system";

export default function CreateRoom() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [propertyType, setPropertyType] = useState("PG");
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [rent, setRent] = useState("");
  const [description, setDescription] = useState("");
  const [amenities, setAmenities] = useState<string[]>([]);
  const [roomImages, setRoomImages] = useState<
    ImagePicker.ImagePickerAsset[]
  >([]);
  const [loading, setLoading] = useState(false);

  const toggleAmenity = (item: string) => {
    setAmenities((previous) =>
      previous.includes(item)
        ? previous.filter((a) => a !== item)
        : [...previous, item]
    );
  };

  const pickImages = async () => {
    if (roomImages.length >= 5) {
      Alert.alert("Photo Limit", "You can upload up to 5 room photos.");
      return;
    }

    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        "Permission Required",
        "Please allow gallery access to upload room photos."
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      selectionLimit: 5 - roomImages.length,
      quality: 0.8,
    });

    if (!result.canceled) {
      setRoomImages((previous) =>
        [...previous, ...result.assets].slice(0, 5)
      );
    }
  };

  const removeImage = (index: number) => {
    setRoomImages((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  const handleCreate = async () => {
    if (
      !title.trim() ||
      !city.trim() ||
      !area.trim() ||
      !description.trim() ||
      !rent
    ) {
      Alert.alert("Missing Details", "Please fill in all fields.");
      return;
    }

    if (!Number.isFinite(Number(rent)) || Number(rent) <= 0) {
      Alert.alert("Invalid Rent", "Enter a valid monthly rent.");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();

      formData.append("title", title.trim());
      formData.append("propertyType", propertyType);
      formData.append("city", city.trim());
      formData.append("area", area.trim());
      formData.append("rent", rent);
      formData.append("description", description.trim());
      formData.append("amenities", JSON.stringify(amenities));

      roomImages.forEach((image) => {
  const file = new File(image.uri);
  formData.append("roomImages", file);
});

      await discoveryApi("rooms", formData);

      Alert.alert("Success", "Room listing created!");
      router.replace("/find-room");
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
      >
        <View style={s.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons
              name="arrow-back"
              size={25}
              color="#FFFFFF"
            />
          </TouchableOpacity>

          <Text style={s.heading}>Create Room Listing</Text>
        </View>

        <Text style={s.subtitle}>
          List your available room or flat.
        </Text>

        <FormField
          label="Listing Title"
          value={title}
          onChange={setTitle}
          placeholder="e.g. Spacious 1BHK in Pune"
        />

        <Text style={s.label}>Property Type</Text>

        <View style={s.options}>
          {["PG", "Flat", "Shared", "Studio"].map((item) => (
            <TouchableOpacity
              key={item}
              style={[
                s.chip,
                propertyType === item && s.selected,
              ]}
              onPress={() => setPropertyType(item)}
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
          label="Area"
          value={area}
          onChange={setArea}
          placeholder="e.g. Baner"
        />

        <FormField
          label="Rent per Month (₹)"
          value={rent}
          onChange={setRent}
          placeholder="Enter monthly rent"
          numeric
        />

        <Text style={s.label}>Amenities</Text>

        <View style={s.options}>
          {["Wi-Fi", "AC", "Parking", "Kitchen", "Furnished"].map(
            (item) => (
              <TouchableOpacity
                key={item}
                style={[
                  s.chip,
                  amenities.includes(item) && s.selected,
                ]}
                onPress={() => toggleAmenity(item)}
              >
                <Text style={s.chipText}>{item}</Text>
              </TouchableOpacity>
            )
          )}
        </View>

        <FormField
          label="About the Room"
          value={description}
          onChange={setDescription}
          placeholder="Describe your room or flat"
          multiline
        />

        {/* Room Photos */}
        <Text style={s.label}>Room Photos (Up to 5)</Text>

        <Text
          style={{
            color: "#A0A6BC",
            fontSize: 13,
            marginBottom: 12,
          }}
        >
          Upload photos of your bedroom, kitchen, living room, etc.
        </Text>

        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 20,
          }}
        >
          {roomImages.map((image, index) => (
            <View
              key={`${image.uri}-${index}`}
              style={{
                width: 100,
                height: 100,
                position: "relative",
              }}
            >
              <Image
                source={{ uri: image.uri }}
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: 12,
                }}
              />

              <TouchableOpacity
                onPress={() => removeImage(index)}
                style={{
                  position: "absolute",
                  top: -8,
                  right: -8,
                  backgroundColor: "#E5484D",
                  borderRadius: 15,
                  width: 27,
                  height: 27,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons
                  name="close"
                  size={17}
                  color="#FFFFFF"
                />
              </TouchableOpacity>
            </View>
          ))}

          {roomImages.length < 5 && (
            <TouchableOpacity
              onPress={pickImages}
              style={{
                width: 100,
                height: 100,
                borderRadius: 12,
                borderWidth: 1,
                borderStyle: "dashed",
                borderColor: "#7465F5",
                backgroundColor: "#171E33",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons
                name="camera-outline"
                size={28}
                color="#9588FF"
              />
              <Text
                style={{
                  color: "#FFFFFF",
                  fontSize: 12,
                  marginTop: 5,
                }}
              >
                Add Photos
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          style={s.button}
          onPress={handleCreate}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={s.buttonText}>List Room</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}
