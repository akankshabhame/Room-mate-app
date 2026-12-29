
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
} from "react-native";

import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { discoveryApi } from "../config/discoveryApi";

const SCREEN_WIDTH = Dimensions.get("window").width;

type Room = {
  _id: string;
  user?: string | { _id: string };
  title?: string;
  propertyType?: string;
  city: string;
  area?: string;
  rent?: number;
  description?: string;
  amenities?: string[];
  roomImages?: string[];
};

export default function RoomDetails() {
  const router = useRouter();
  const { roomId } = useLocalSearchParams<{ roomId: string }>();

  const [room, setRoom] = useState<Room | null>(null);
  const [currentUserId, setCurrentUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadRoom = async () => {
      try {
        setLoading(true);
        setError("");

        const storedUser = await AsyncStorage.getItem("user");

        if (storedUser) {
          const user = JSON.parse(storedUser);
          if (active) {
            setCurrentUserId(String(user.id || user._id || ""));
          }
        }

        const rooms = await discoveryApi("rooms");
        const selectedRoom = rooms.find(
          (item: Room) => item._id === roomId
        );

        if (!selectedRoom) {
          throw new Error("This room listing could not be found.");
        }

        if (active) setRoom(selectedRoom);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load room details."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    if (roomId) loadRoom();

    return () => {
      active = false;
    };
  }, [roomId]);

  const getOwnerId = () => {
    if (!room?.user) return "";
    if (typeof room.user === "string") return room.user;
    return room.user._id || "";
  };

  const contactOwner = () => {
    const ownerId = getOwnerId();

    if (!ownerId || !currentUserId) {
      return;
    }

    if (ownerId === currentUserId) {
      return;
    }

    router.push({
      pathname: "/conversation",
      params: {
        userId: ownerId,
        name: "Room Owner",
      },
    });
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#9588FF" />
        <Text style={styles.loadingText}>Loading room details...</Text>
      </View>
    );
  }

  if (error || !room) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle-outline" size={45} color="#9588FF" />
        <Text style={styles.errorText}>
          {error || "Room details unavailable."}
        </Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.buttonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const ownerId = getOwnerId();
  const isOwner = !!currentUserId && ownerId === currentUserId;
  const images = room.roomImages || [];

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Room photo gallery */}
        <View style={styles.galleryContainer}>
          {images.length > 0 ? (
            <FlatList
              data={images}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              keyExtractor={(image, index) => `${image}-${index}`}
              renderItem={({ item }) => (
                <Image
                  source={{ uri: item }}
                  style={styles.galleryImage}
                  resizeMode="cover"
                />
              )}
            />
          ) : (
            <View style={styles.noImage}>
              <Ionicons name="home-outline" size={65} color="#9588FF" />
              <Text style={styles.noImageText}>No room photos available</Text>
            </View>
          )}

          <TouchableOpacity
            style={styles.backIcon}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={23} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={styles.photoCount}>
            <Ionicons name="images-outline" size={15} color="#FFFFFF" />
            <Text style={styles.photoCountText}>
              {images.length} {images.length === 1 ? "Photo" : "Photos"}
            </Text>
          </View>
        </View>

        {/* Room information */}
        <View style={styles.details}>
          <Text style={styles.title}>
            {room.title || "Room Listing"}
          </Text>

          <Text style={styles.rent}>
            ₹{room.rent?.toLocaleString("en-IN")}{" "}
            <Text style={styles.perMonth}>/ month</Text>
          </Text>

          <View style={styles.locationRow}>
            <Ionicons name="location" size={19} color="#A99BFF" />
            <Text style={styles.location}>
              {[room.area, room.city].filter(Boolean).join(", ")}
            </Text>
          </View>

          {!!room.propertyType && (
            <View style={styles.typeBadge}>
              <Text style={styles.typeText}>{room.propertyType}</Text>
            </View>
          )}

          {/* Amenities */}
          <Text style={styles.sectionTitle}>Amenities</Text>

          {room.amenities?.length ? (
            <View style={styles.amenitiesContainer}>
              {room.amenities.map((amenity, index) => (
                <View style={styles.amenity} key={`${amenity}-${index}`}>
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={19}
                    color="#A99BFF"
                  />
                  <Text style={styles.amenityText}>{amenity}</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.description}>
              No amenities added by the owner.
            </Text>
          )}

          {/* Description */}
          <Text style={styles.sectionTitle}>About this place</Text>
          <Text style={styles.description}>
            {room.description || "The owner has not added a description yet."}
          </Text>

          <View style={styles.ownerNote}>
            <Ionicons
              name="chatbubble-ellipses-outline"
              size={21}
              color="#A99BFF"
            />
            <Text style={styles.ownerNoteText}>
              Have questions about this room? Contact the owner directly.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Contact owner button */}
      {!isOwner && (
        <View style={styles.bottomContainer}>
          <TouchableOpacity
            style={[
              styles.contactButton,
              (!ownerId || !currentUserId) && styles.disabledButton,
            ]}
            onPress={contactOwner}
            disabled={!ownerId || !currentUserId}
            activeOpacity={0.85}
          >
            <Ionicons
              name="chatbubble-ellipses-outline"
              size={20}
              color="#FFFFFF"
            />
            <Text style={styles.contactButtonText}>Contact Owner</Text>
          </TouchableOpacity>
        </View>
      )}

      {isOwner && (
        <View style={styles.bottomContainer}>
          <View style={styles.ownerLabel}>
            <Ionicons name="checkmark-circle" size={20} color="#A99BFF" />
            <Text style={styles.ownerLabelText}>Your Room Listing</Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0B1020",
  },
  center: {
    flex: 1,
    backgroundColor: "#0B1020",
    alignItems: "center",
    justifyContent: "center",
    padding: 25,
  },
  loadingText: {
    color: "#A5ABC0",
    marginTop: 12,
  },
  errorText: {
    color: "#FFFFFF",
    fontSize: 16,
    textAlign: "center",
    marginTop: 15,
  },
  backButton: {
    marginTop: 20,
    backgroundColor: "#7465F5",
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 12,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  scrollContent: {
    paddingBottom: 25,
  },
  galleryContainer: {
    height: 290,
    position: "relative",
    backgroundColor: "#171E33",
  },
  galleryImage: {
    width: SCREEN_WIDTH,
    height: 290,
  },
  noImage: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  noImageText: {
    color: "#A5ABC0",
    fontSize: 14,
  },
  backIcon: {
    position: "absolute",
    top: 48,
    left: 18,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(11,16,32,0.75)",
    alignItems: "center",
    justifyContent: "center",
  },
  photoCount: {
    position: "absolute",
    right: 16,
    bottom: 15,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(11,16,32,0.75)",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  photoCountText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  details: {
    padding: 22,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "800",
  },
  rent: {
    color: "#8239f9",
    fontSize: 21,
    fontWeight: "800",
    marginTop: 9,
  },
  perMonth: {
    color: "#A5ABC0",
    fontSize: 14,
    fontWeight: "400",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 14,
  },
  location: {
    color: "#C1C6D5",
    fontSize: 14,
    flex: 1,
  },
  typeBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#25204A",
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 20,
    marginTop: 15,
  },
  typeText: {
    color: "#B9AEFF",
    fontWeight: "600",
    fontSize: 12,
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
    marginTop: 27,
    marginBottom: 13,
  },
  amenitiesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  amenity: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: "#171E33",
    borderWidth: 1,
    borderColor: "#303954",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
  },
  amenityText: {
    color: "#E2E4EF",
    fontSize: 13,
  },
  description: {
    color: "#A5ABC0",
    fontSize: 14,
    lineHeight: 23,
  },
  ownerNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#171E33",
    borderRadius: 14,
    padding: 15,
    marginTop: 25,
  },
  ownerNoteText: {
    color: "#C1C6D5",
    fontSize: 13,
    lineHeight: 20,
    flex: 1,
  },
  bottomContainer: {
    paddingHorizontal: 20,
    paddingTop: 13,
    paddingBottom: 25,
    backgroundColor: "#11182B",
    borderTopWidth: 1,
    borderTopColor: "#303954",
  },
  contactButton: {
    backgroundColor: "#853cf4",
    borderRadius: 14,
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  disabledButton: {
    opacity: 0.5,
  },
  contactButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  ownerLabel: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    minHeight: 40,
  },
  ownerLabelText: {
    color: "#A99BFF",
    fontSize: 15,
    fontWeight: "600",
  },
});
