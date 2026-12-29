
import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Image,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
} from "react-native";

const images = [
  require("../../../assets/images/img1.png"),
  require("../../../assets/images/img2.png"),
  require("../../../assets/images/img3.png"),
  require("../../../assets/images/img4.png"),
];

export default function AutoImageCarousel() {
  const scrollRef = useRef<React.ElementRef<typeof ScrollView>>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const { width } = useWindowDimensions();

  const cardWidth = Math.min(width - 40, 500);
  const gap = 12;
  const stride = cardWidth + gap;

  // Automatic image scrolling
  useEffect(() => {
    const interval = setInterval(() => {
      const nextIndex = (activeIndex + 1) % images.length;

      scrollRef.current?.scrollTo({
        x: nextIndex * stride,
        animated: true,
      });

      setActiveIndex(nextIndex);
    }, 3000);

    return () => clearInterval(interval);
  }, [activeIndex, stride]);

  // Update active dot when manually swiping
  const handleScroll = (event: any) => {
    const offset = event.nativeEvent.contentOffset.x;
    const index = Math.round(offset / stride);

    setActiveIndex(
      Math.max(0, Math.min(index, images.length - 1))
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={stride}
        snapToAlignment="start"
        decelerationRate="fast"
        contentContainerStyle={styles.scrollContent}
        onMomentumScrollEnd={handleScroll}
      >
        {images.map((item, index) => (
          <Image
            key={index}
            source={item}
            style={[
              styles.image,
              { width: cardWidth },
            ]}
            resizeMode="cover"
          />
        ))}
      </ScrollView>

      {/* Carousel indicator dots */}
      <View style={styles.dotsContainer}>
        {images.map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              activeIndex === index && styles.activeDot,
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
   width: "100%",
   marginTop: -200,
   marginBottom: 180,
   overflow: "hidden",
  },

  scrollContent: {
    paddingHorizontal: 20,
    gap: 17,
  },

  image: {
    height: 160,
    borderRadius: 18,
    backgroundColor: "#171E33",
  },

  dotsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 12,
    gap: 7,
  },

  dot: {
    width: 7,
    height: 7,
    borderRadius: 10,
    backgroundColor: "#45405F",
  },

  activeDot: {
    width: 20,
    backgroundColor: "#9588FF",
  },
});
