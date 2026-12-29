import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, usePathname } from "expo-router";

const tabs = [
  {
    label: "Home",
    path: "/dashboard",
    icon: "home-outline",
    activeIcon: "home",
  },
  {
    label: "Chat",
    path: "/chat",
    icon: "chatbubble-outline",
    activeIcon: "chatbubble",
  },
  {
    label: "Create",
    path: "/create",
    icon: "add-circle-outline",
    activeIcon: "add-circle",
  },
  {
    label: "Profile",
    path: "/profile",
    icon: "person-outline",
    activeIcon: "person",
  },
] as const;

export default function BottomNav() {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <View style={styles.bottomNav}>
      {tabs.map((tab) => {
        const active = pathname === tab.path;
        const color = active ? "#723dda" : "#ceaaf8";

        return (
          <TouchableOpacity
            key={tab.path}
            style={styles.navButton}
            onPress={() => {
              if (!active) {
                router.replace(tab.path);
              }
            }}
          >
            <Ionicons
              name={active ? tab.activeIcon : tab.icon}
              size={26}
              color={color}
            />

            <Text style={[styles.navText, { color }]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bottomNav: {
    height: 75,
    backgroundColor: "#11182B",
    borderTopWidth: 1,
    borderTopColor: "#303954",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingBottom: 8,
  },
  navButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  navText: {
    fontSize: 12,
    fontWeight: "500",
  },
});