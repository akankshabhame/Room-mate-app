
import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Image,
} from "react-native";

import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import BottomNav from "../components/ui/BottomNav";
import { chatApi } from "../config/chatApi";

type Conversation = {
  userId: string;
  name: string;
  profileImage?: string;
  lastMessage: string;
  createdAt: string;
};

export default function Chat() {
  const router = useRouter();

  const [conversations, setConversations] =
    useState<Conversation[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const load = async () => {
        try {
          setLoading(true);
          setError("");

          const data = await chatApi("conversations");
          console.log("CHAT CONVERSATIONS:", JSON.stringify(data, null, 2));

          if (active) setConversations(data);
        } catch (err) {
          if (active) setError(String(err));
        } finally {
          if (active) setLoading(false);
        }
      };

      load();

      return () => {
        active = false;
      };
    }, [])
  );

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.heading}>Chats</Text>

        <Text style={styles.subtitle}>
          Your conversations with roommates.
        </Text>

        {loading ? (
          <ActivityIndicator color="#9588FF" />
        ) : error ? (
          <Text style={styles.subtitle}>{error}</Text>
        ) : (
          <FlatList
            data={conversations}
            keyExtractor={(item) => item.userId}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Ionicons
                  name="chatbubbles-outline"
                  size={65}
                  color="#9588FF"
                />

                <Text style={styles.emptyTitle}>
                  No conversations yet
                </Text>

                <Text style={styles.subtitle}>
                  Find a roommate and tap Chat to start
                  a conversation.
                </Text>

                <TouchableOpacity
                  style={styles.button}
                  onPress={() => router.push("/find-roommate")}
                >
                  <Text style={styles.buttonText}>
                    Find a Roommate
                  </Text>
                </TouchableOpacity>
              </View>
            }
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.card}
                onPress={() =>
                  router.push({
                    pathname: "/conversation",
                    params: {
                      userId: item.userId,
                      name: item.name,
                       profileImage: item.profileImage || "",
                    },
                  })
                }
              >
                {item.profileImage ? (
                  <Image
                    source={{ uri: item.profileImage }}
                    style={styles.avatar}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.avatar}>
                    <Ionicons
                      name="person"
                      size={27}
                      color="#9588FF"
                    />
                  </View>
                )}

                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>
                    {item.name}
                  </Text>

                  <Text
                    style={styles.subtitle}
                    numberOfLines={1}
                  >
                    {item.lastMessage}
                  </Text>
                </View>

                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color="#9299AC"
                />
              </TouchableOpacity>
            )}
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
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "700",
  },
  subtitle: {
    color: "#9299AC",
    fontSize: 14,
    marginTop: 7,
    marginBottom: 18,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: "#171E33",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#25204A",
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
  },
  empty: {
    alignItems: "center",
    paddingTop: 100,
  },
  emptyTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
    marginTop: 20,
  },
  button: {
    backgroundColor: "#7465F5",
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 13,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});
