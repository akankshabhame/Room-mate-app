
import React from "react";
import {
  View,
  Text,
   TouchableOpacity,
  StyleSheet,
  StatusBar,
} from "react-native";
import { useRouter } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";

export default function LandingPage() {
 const router = useRouter();
  const player = useVideoPlayer(
    require("../../assets/videos/img.mp4"),
    (player) => {
      player.loop = true;
      player.muted = true;
      player.play();
    }
  );

  return (
    <View style={styles.container}>

      <StatusBar hidden />

      {/* Background Video */}
      <VideoView
        player={player}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        nativeControls={false}
        playsInline
      />

      {/* Dark Overlay */}
      <View
        pointerEvents="none"
        style={styles.overlay}
      />

      {/* Main Content */}
       <View style={styles.buttonContainer}>
      <TouchableOpacity
        style={styles.getStartedButton}
        onPress={() => router.push("/register")}
      >
        <Text style={styles.getStartedText}>Get Started</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.loginButton}
        onPress={() => router.push("/login")}
      >
        <Text style={styles.loginText}>Login</Text>
      </TouchableOpacity>
    </View>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#05091C",
    overflow: "hidden",
  },

  backgroundVideo: {
    ...StyleSheet.absoluteFill,
    width: "100%",
    height: "100%",
    zIndex: 0,
  },

  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(3, 7, 25, 0.48)",
    zIndex: 1,
  },

  content: {
    flex: 1,
    justifyContent: "space-between",
    paddingHorizontal: 28,
    paddingTop: 100,
    paddingBottom: 55,
    zIndex: 2,
  },

  logoContainer: {
    alignItems: "center",
  },


  bottomContent: {
    alignItems: "center",
  },

  

  highlight: {
    color: "#B9A8FF",
  },
   buttonContainer: {
    width: "100%",
    gap: 14,
    marginTop: 600,
  },
  getStartedButton: {
    backgroundColor: "#6C63FF",
    paddingVertical: 17,
    borderRadius: 14,
    alignItems: "center",
  },
  getStartedText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  loginButton: {
    backgroundColor: "transparent",
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
    paddingVertical: 17,
    borderRadius: 14,
    alignItems: "center",
  },
  loginText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  

});
