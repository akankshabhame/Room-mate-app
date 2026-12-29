
import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Image,
} from "react-native";

import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

import BottomNav from "./BottomNav";
import { discoveryApi } from "../../config/discoveryApi";

type Item = {
  _id: string;
  user?: string | {
    _id: string;
    fullName?: string;
    profileImage?: string;
  };
  name?: string;
  age?: number;
  gender?: string;
  about?: string;
  budget?: number;
  lifestyle?: string;
  profileImage?: string;
  title?: string;
  propertyType?: string;
  area?: string;
  rent?: number;
  amenities?: string[];
  description?: string;
  roomImages?: string[];
  city: string;
};

export default function DiscoveryList({
  type,
}: {
  type: "roommates" | "rooms";
}) {
  const isRoommate = type === "roommates";
  const router = useRouter();

  const [items, setItems] = useState<Item[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentUserId, setCurrentUserId] = useState("");

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const load = async () => {
        try {
          setLoading(true);
          setError("");

          const storedUser = await AsyncStorage.getItem("user");

          if (storedUser) {
            const user = JSON.parse(storedUser);

            if (active) {
              setCurrentUserId(
                String(user.id || user._id || "")
              );
            }
          }

          const data = await discoveryApi(type);

          if (active) setItems(data);
        } catch (err) {
          if (active) {
            setError(
              err instanceof Error
                ? err.message
                : "Could not load profiles."
            );
          }
        } finally {
          if (active) setLoading(false);
        }
      };

      load();

      return () => {
        active = false;
      };
    }, [type])
  );

  const getUserId = (item: Item): string => {
    if (typeof item.user === "string") return item.user;
    return item.user?._id || "";
  };

  const getProfileImage = (item: Item): string => {
    if (typeof item.user === "object" && item.user) {
      return item.user.profileImage || item.profileImage || "";
    }

    return item.profileImage || "";
  };

  const openChat = (item: Item) => {
    const userId = getUserId(item);

    if (!userId || !currentUserId || userId === currentUserId) {
      return;
    }

    router.push({
      pathname: "/conversation",
      params: {
        userId,
        name: item.name || "Roommate",
        profileImage: getProfileImage(item),
      },
    });
  };

  const openRoomDetails = (item: Item) => {
    router.push({
      pathname: "/room-details",
      params: {
        roomId: item._id,
      },
    });
  };

  const filtered = items.filter((item) =>
    [
      item.name,
      item.title,
      item.city,
      item.area,
      item.lifestyle,
      item.propertyType,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.heading}>
          {isRoommate ? "Find a Roommate" : "Find a Room"}
        </Text>

        <View style={styles.searchBar}>
          <Ionicons
            name="search-outline"
            size={22}
            color="#9299AC"
          />

          <TextInput
            style={styles.searchInput}
            placeholder={
              isRoommate
                ? "Search by name or location"
                : "Search by area or city"
            }
            placeholderTextColor="#9299AC"
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {loading ? (
          <ActivityIndicator color="#9588FF" size="large" />
        ) : error ? (
          <Text style={styles.description}>{error}</Text>
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => item._id}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Ionicons
                  name={isRoommate ? "people-outline" : "home-outline"}
                  size={55}
                  color="#9588FF"
                />

                <Text style={styles.description}>
                  {search
                    ? "No matching results."
                    : isRoommate
                    ? "No roommate profiles yet."
                    : "No room listings yet."}
                </Text>
              </View>
            }
            renderItem={({ item }) => {
              const profileUserId = getUserId(item);

              const isOwnProfile =
                currentUserId !== "" &&
                profileUserId === currentUserId;

              const canChat =
                isRoommate &&
                !!profileUserId &&
                !!currentUserId &&
                !isOwnProfile;

              const profileImage = getProfileImage(item);

              return (
                <TouchableOpacity
                  style={styles.card}
                  activeOpacity={0.85}
                  disabled={isRoommate}
                  onPress={() => openRoomDetails(item)}
                >
                  {!isRoommate && !!item.roomImages?.[0] ? (
                    <Image
                      source={{ uri: item.roomImages[0] }}
                      style={styles.roomImage}
                      resizeMode="cover"
                    />
                  ) : null}

                  <View style={styles.cardHeader}>
                    {isRoommate && !!profileImage ? (
                      <Image
                        source={{ uri: profileImage }}
                        style={styles.profileImage}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={styles.iconBox}>
                        <Ionicons
                          name={isRoommate ? "person" : "home"}
                          size={30}
                          color="#9588FF"
                        />
                      </View>
                    )}

                    <View style={{ flex: 1 }}>
                      <Text style={styles.title}>
                        {isRoommate
                          ? `${item.name || "Roommate"}${
                              item.age ? `, ${item.age}` : ""
                            }`
                          : item.title || "Room Listing"}
                      </Text>

                      <View style={styles.locationRow}>
                        <Ionicons
                          name="location-outline"
                          size={15}
                          color="#A5ABC0"
                        />

                        <Text style={styles.description}>
                          {[item.area, item.city]
                            .filter(Boolean)
                            .join(", ")}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {(isRoommate ? item.budget : item.rent) != null && (
                    <Text style={styles.price}>
                      ₹
                      {(isRoommate ? item.budget : item.rent)
                        ?.toLocaleString("en-IN")}{" "}
                      / month
                    </Text>
                  )}

                  <Text style={styles.description}>
                    {isRoommate
                      ? [item.gender, item.lifestyle]
                          .filter(Boolean)
                          .join(" · ")
                      : item.propertyType}
                  </Text>

                  {!!(isRoommate ? item.about : item.description) && (
                    <Text style={styles.description} numberOfLines={3}>
                      {isRoommate ? item.about : item.description}
                    </Text>
                  )}

                  {!isRoommate && !!item.amenities?.length && (
                    <Text style={styles.tags}>
                      {item.amenities.join(" · ")}
                    </Text>
                  )}

                  {!isRoommate && (
                    <View style={styles.viewDetails}>
                      <Text style={styles.viewDetailsText}>
                        View room details
                      </Text>

                      <Ionicons
                        name="arrow-forward"
                        size={17}
                        color="#A99BFF"
                      />
                    </View>
                  )}

                  {canChat && (
                    <TouchableOpacity
                      style={styles.chatButton}
                      onPress={() => openChat(item)}
                      activeOpacity={0.8}
                    >
                      <Ionicons
                        name="chatbubble-outline"
                        size={19}
                        color="#FFFFFF"
                      />

                      <Text style={styles.chatButtonText}>Chat</Text>
                    </TouchableOpacity>
                  )}

                  {isRoommate && isOwnProfile && (
                    <View style={styles.ownProfileBadge}>
                      <Ionicons
                        name="person-circle-outline"
                        size={16}
                        color="#A99BFF"
                      />

                      <Text style={styles.ownProfileText}>
                        Your Profile
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            }}
          />
        )}
      </View>

      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0B1020",
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 55,
  },
  heading: {
    textAlign:"center",
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 20,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#171E33",
    borderWidth: 1,
    borderColor: "#303954",
    borderRadius: 12,
    paddingHorizontal: 15,
    marginBottom: 20,
  },
  searchInput: {
    flex: 1,
    height: 52,
    color: "#FFFFFF",
    fontSize: 14,
  },
  listContent: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: "#171E33",
    borderWidth: 1,
    borderColor: "#303954",
    borderRadius: 18,
    padding: 18,
    marginBottom: 15,
    overflow: "hidden",
  },
  roomImage: {
    width: "100%",
    height: 190,
    borderRadius: 14,
    marginBottom: 15,
    backgroundColor: "#25204A",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 10,
  },
  iconBox: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#25204A",
    alignItems: "center",
    justifyContent: "center",
  },
  profileImage: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#25204A",
  },
  title: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "700",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  description: {
    color: "#A5ABC0",
    fontSize: 14,
    lineHeight: 21,
    marginTop: 5,
  },
  price: {
    color: "#A99BFF",
    fontSize: 17,
    fontWeight: "700",
    marginTop: 5,
  },
  tags: {
    color: "#A99BFF",
    marginTop: 12,
    fontSize: 13,
  },
  viewDetails: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 15,
  },
  viewDetailsText: {
    color: "#A99BFF",
    fontSize: 14,
    fontWeight: "600",
  },
  chatButton: {
    backgroundColor: "#7a2cf7",
    borderRadius: 12,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 16,
  },
  chatButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  ownProfileBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    backgroundColor: "#25204A",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginTop: 14,
  },
  ownProfileText: {
    color: "#A99BFF",
    fontSize: 12,
    fontWeight: "600",
  },
  empty: {
    alignItems: "center",
    paddingTop: 90,
    gap: 12,
  },
});
