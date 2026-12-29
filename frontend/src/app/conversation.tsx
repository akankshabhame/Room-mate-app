import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Image,
} from "react-native";

import {
  useLocalSearchParams,
  useRouter,
} from "expo-router";

import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { io } from "socket.io-client";

import { API_URL } from "../config/api";
import { chatApi } from "../config/chatApi";

type Message = {
  _id: string;
  sender: string;
  receiver: string;
  text: string;
  createdAt: string;
};

export default function Conversation() {
  const router = useRouter();

  const { userId, name, profileImage } = useLocalSearchParams<{
    userId: string;
    name: string;
    profileImage?: string;
  }>();

  const [myId, setMyId] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  const addMessage = (message: Message) => {
    setMessages((previous) =>
      previous.some((m) => m._id === message._id)
        ? previous
        : [...previous, message]
    );
  };

  useEffect(() => {
    let active = true;
    let socket: ReturnType<typeof io> | undefined;

    const initialize = async () => {
      try {
        const storedUser = await AsyncStorage.getItem("user");
        const token = await AsyncStorage.getItem("token");

        if (!active || !storedUser || !token) return;

        const user = JSON.parse(storedUser);
        const currentId = user.id || user._id;

        setMyId(currentId);

        socket = io(API_URL, {
          auth: { token },
        });

        socket.on("new-message", (message: Message) => {
          const belongsToChat =
            (message.sender === currentId &&
              message.receiver === userId) ||
            (message.sender === userId &&
              message.receiver === currentId);

          if (belongsToChat) addMessage(message);
        });

        const history = await chatApi(`messages/${userId}`);

        if (active) {
          setMessages((previous) => {
            const combined = [...history, ...previous];

            return combined.filter(
              (m, index, all) =>
                all.findIndex((x) => x._id === m._id) === index
            ).sort(
              (a, b) =>
                new Date(a.createdAt).getTime() -
                new Date(b.createdAt).getTime()
            );
          });
        }
      } catch (error) {
        if (active) {
          Alert.alert("Chat error", String(error));
        }
      }
    };

    initialize();

    return () => {
      active = false;
      socket?.disconnect();
    };
  }, [userId]);

  const sendMessage = async () => {
    if (!text.trim() || sending || !myId) return;

    const messageText = text.trim();

    try {
      setSending(true);

      const message = await chatApi("messages", {
        receiver: userId,
        text: messageText,
      });

      addMessage(message);
      setText("");
    } catch (error) {
      Alert.alert("Message failed", String(error));
    } finally {
      setSending(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons
            name="arrow-back"
            size={25}
            color="#FFFFFF"
          />
        </TouchableOpacity>

        {profileImage ? (
  <Image
    source={{ uri: profileImage }}
    style={styles.avatar}
    resizeMode="cover"
  />
) : (
  <View style={styles.avatar}>
    <Ionicons name="person" size={24} color="#9588FF" />
  </View>
)}

        <Text style={styles.name}>{name}</Text>
      </View>

      <FlatList
        data={[...messages].reverse()}
        inverted
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.messageList}
        renderItem={({ item }) => {
          const mine = item.sender === myId;

          return (
            <View
              style={[
                styles.bubble,
                mine ? styles.mine : styles.theirs,
              ]}
            >
              <Text style={styles.messageText}>
                {item.text}
              </Text>

              <Text style={styles.time}>
                {new Date(item.createdAt).toLocaleTimeString(
                  [],
                  { hour: "2-digit", minute: "2-digit" }
                )}
              </Text>
            </View>
          );
        }}
      />

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Type a message..."
          placeholderTextColor="#9299AC"
          value={text}
          onChangeText={setText}
          maxLength={2000}
          editable={!sending}
        />

        <TouchableOpacity
          style={styles.sendButton}
          onPress={sendMessage}
          disabled={sending}
        >
          <Ionicons
            name="send"
            size={20}
            color="#FFFFFF"
          />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0B1020",
  },
  header: {
    paddingTop: 50,
    paddingBottom: 18,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: "#11182B",
    borderBottomWidth: 1,
    borderBottomColor: "#303954",
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#25204A",
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "700",
    flex: 1,
  },
  messageList: {
    padding: 18,
  },
  bubble: {
    maxWidth: "80%",
    padding: 13,
    borderRadius: 16,
    marginVertical: 5,
  },
  mine: {
    alignSelf: "flex-end",
    backgroundColor: "#832bff",
    borderBottomRightRadius: 3,
  },
  theirs: {
    alignSelf: "flex-start",
    backgroundColor: "#252D43",
    borderBottomLeftRadius: 3,
  },
  messageText: {
    color: "#FFFFFF",
    fontSize: 15,
    lineHeight: 21,
  },
  time: {
    color: "#D5D2F0",
    fontSize: 10,
    alignSelf: "flex-end",
    marginTop: 5,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 16,
    backgroundColor: "#11182B",
  },
  input: {
    flex: 1,
    backgroundColor: "#171E33",
    color: "#FFFFFF",
    borderRadius: 24,
    paddingHorizontal: 17,
    height: 48,
  },
  sendButton: {
    backgroundColor: "#9210f6",
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
});