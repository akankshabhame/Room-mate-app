import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import BottomNav from "../components/ui/BottomNav";

export default function Create() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.heading}>
          Create Your Profile
        </Text>

        <Text style={styles.subtitle}>
          What would you like to create?
        </Text>

        <TouchableOpacity
          style={styles.card}
          onPress={() => router.push("/create-roommate")}
        >
          <View style={styles.iconBox}>
            <Ionicons
              name="people"
              size={32}
              color="#9588FF"
            />
          </View>

          <View style={styles.cardText}>
            <Text style={styles.title}>
              Roommate Profile
            </Text>
            <Text style={styles.description}>
              Let others know about you and your preferences.
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={22}
            color="#9588FF"
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.card}
          onPress={() => router.push("/create-room")}
        >
          <View style={styles.iconBox}>
            <Ionicons
              name="home"
              size={32}
              color="#9588FF"
            />
          </View>

          <View style={styles.cardText}>
            <Text style={styles.title}>
              Room Listing
            </Text>
            <Text style={styles.description}>
              List your room or flat to find the right people.
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={22}
            color="#9588FF"
          />
        </TouchableOpacity>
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
    paddingTop: 65,
  },
  heading: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "700",
    textAlign: "center",
  },
  subtitle: {
    color: "#A5ABC0",
    fontSize: 15,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 35,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#171E33",
    borderWidth: 1,
    borderColor: "#303954",
    borderRadius: 18,
    padding: 18,
    gap: 14,
    marginBottom: 18,
  },
  iconBox: {
    width: 55,
    height: 55,
    borderRadius: 16,
    backgroundColor: "#25204A",
    alignItems: "center",
    justifyContent: "center",
  },
  cardText: {
    flex: 1,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
  },
  description: {
    color: "#9299AC",
    fontSize: 13,
    lineHeight: 19,
    marginTop: 5,
  },
});