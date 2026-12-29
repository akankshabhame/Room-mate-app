
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import AutoImageCarousel from "../components/ui/AutoImageCarousel";

export default function Dashboard() {
    const router = useRouter();
  const [name, setName] = useState("");

  
useEffect(() => {
  const loadUser = async () => {
    try {
      const storedUser = await AsyncStorage.getItem("user");

      console.log("Stored user:", storedUser);

      if (storedUser) {
        const user = JSON.parse(storedUser);

        console.log("User full name:", user.fullName);

        setName(user.fullName || "");
      }
    } catch (error) {
      console.log("Could not load user:", error);
    }
  };

  loadUser();
}, []);


    return (
    <View style={styles.container}>

  

      {/* Dashboard Content */}
      <View style={styles.content}>
        <Text style={styles.logo}>roomie.</Text>

        <Text style={styles.heading}>
          Hello, {name}!
        </Text>

        <Text style={styles.description}>
          Find your perfect place and connect
          with people who match your lifestyle.
        </Text>
      </View>

  <View style={styles.cardRow}>
  <TouchableOpacity
    style={styles.card}
    onPress={() => router.push("/find-roommate")}
  >
    <Ionicons name="people" size={70} color="#9f73ea" />
    <Text style={styles.cardTitle}>Find a Roommate</Text>
    <Text style={styles.cardDescription}>
      
    </Text>
    
  </TouchableOpacity>

  <TouchableOpacity
    style={styles.card}
    onPress={() => router.push("/find-room")}
  >
    <Ionicons name="home" size={70} color="#9f73ea" />
    <Text style={styles.cardTitle}>Find a Room</Text>
    <Text style={styles.cardDescription}>
      
    </Text>
   
  </TouchableOpacity>
  
  </View>
      <AutoImageCarousel />
      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>

        <TouchableOpacity
          style={styles.navButton}
          onPress={() => router.replace("/dashboard")}
        >
          <Ionicons name="home" size={25} color="#844df1" />
          <Text style={styles.activeText}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navButton}
          onPress={() => router.push("/chat")}
        >
          <Ionicons
            name="chatbubble-outline"
            size={25}
            color="#b283f0"
          />
          <Text style={styles.navText}>Chat</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navButton}
          onPress={() => router.push("/create")}
        >
          <Ionicons
            name="add-circle-outline"
            size={28}
            color="#b283f0"
          />
          <Text style={styles.navText}>Create</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navButton}
          onPress={() => router.push("/profile")}
        >
          <Ionicons
            name="person-outline"
            size={25}
            color="#b283f0"
          />
          <Text style={styles.navText}>Profile</Text>
        </TouchableOpacity>

      </View>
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
    paddingHorizontal: 26,
    paddingTop: 60,
  },

  logo: {
    color: "#8B7CFF",
    fontSize: 27,
    fontWeight: "bold",
    marginBottom: 25,
  },

  heading: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "bold",
    marginBottom: 12,
  },

  description: {
    color: "#9299AC",
    fontSize: 15,
    lineHeight: 24,
  },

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
    color: "#c28af7",
  },

  activeText: {
    fontSize: 12,
    color: "#9161f8",
    fontWeight: "700",
  },
  cardRow: {
  flexDirection: "row",
  gap: 12,
  marginBottom: 250,
 
},
card: {
  
  flex: 1,
  minHeight: 190,
  backgroundColor: "#311565",
  borderColor: "#303954",
  borderWidth: 1,
  borderRadius: 18,
  padding: 16,
  alignItems: "center",
},
cardTitle: {
  color: "#FFFFFF",
  fontSize: 17,
  fontWeight: "700",
  textAlign: "center",
  marginTop: 12,
},
cardDescription: {
  color: "#9299AC",
  fontSize: 13,
  textAlign: "center",
  marginTop: 6,
},
arrow: {
  width: 28,
  height: 28,
  borderRadius: 14,
  backgroundColor: "#7465F5",
  alignItems: "center",
  justifyContent: "center",
  alignSelf: "flex-end",
  marginTop: "auto",
},

});
