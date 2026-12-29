import React, { useRef, useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  SafeAreaView,
  Animated,
  Pressable,
  Platform,
  useWindowDimensions,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ERP_COLOR_CODE } from "../../utils/constants";
import FullViewLoader from "../../components/loader/FullViewLoader";
import MaterialIcons from "@react-native-vector-icons/material-icons";
import FastImage from "react-native-fast-image";
import { ERP_GIF } from "../../assets";

const { width, height } = Dimensions.get("window");
const slides = [
  {
    id: "1",
    title: "Welcome to Oeuvre Healthcare",
    desc: "Crafting masterpieces in healthcare through innovation, advanced medical technology, and a commitment to delivering quality healthcare solutions for a healthier tomorrow.",
    image: ERP_GIF.ANALYTICS_ANIMATED,
    bgColor: ["#e8e5ff", "#ffffff"],
    statusBar: "#e8e5ff",
    layout: { titleY: -40, descY: 0, align: "center" },
  },
  {
    id: "2",
    title: "The Art of Healing",
    desc: "Combining medical expertise, innovative technology, and patient-focused solutions to transform healthcare experiences and make quality treatment more accessible.",
    image: ERP_GIF.DASHBOARD,
    bgColor: ["#e4eaff", "#ffffff"],
    statusBar: "#e4eaff",
    layout: { titleY: -20, descY: 10, align: "left" },
  },
  {
    id: "3",
    title: "Where Quality Meets Affordability",
    desc: "Committed to making healthcare more accessible through quality pharmaceutical products, trusted healthcare solutions, and affordable medical innovations.",
    image: ERP_GIF.FLOWCHART,
    bgColor: ["#e8e5ff", "#ffffff"],
    statusBar: "#e8e5ff",
    layout: { titleY: -30, descY: 10, align: "right" },
  },
  {
    id: "4",
    title: "Innovating Healthcare for a Better Tomorrow",
    desc: "Empowering healthcare through innovation, quality, and technology. Building a healthier future with reliable solutions that put people and their well-being first.",
    image: ERP_GIF.CHART,
    bgColor: ["#eee8ff", "#ffffff"],
    statusBar: "#eee8ff",
    layout: { titleY: -20, descY: 10, align: "center" },
  },
];

const Onboarding = ({ navigation }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef(null);
  const waveAnim = useRef(new Animated.Value(0)).current;
  const bgAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const [loading, setLoading] = useState(true);
  const { height, width } = useWindowDimensions();
  const isLandscape = width > height;

  useEffect(() => {
    if (!loading) {
      startWaveAnimation();
    }
    checkOnboardStatus();
  }, []);

  useEffect(() => {
    Animated.timing(bgAnim, {
      toValue: currentIndex,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [currentIndex]);

  const checkOnboardStatus = async () => {
    try {
      const seen = await AsyncStorage.getItem("onboardSeen");
      if (seen) {
        navigation.replace("Login");
      } else {
        setLoading(false);
      }
    } catch (e) {
      setLoading(false);
    }
  };

  if (loading)
    return (
      <>
        <FullViewLoader isShowTop={false} />
      </>
    );

  const startWaveAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(waveAnim, {
          toValue: 15,
          duration: 1800,
          useNativeDriver: true,
        }),
        Animated.timing(waveAnim, {
          toValue: -15,
          duration: 1800,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  };

  const animatePress = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleNext = () => {
    animatePress();
    if (currentIndex < slides.length - 1)
      flatListRef.current.scrollToIndex({ index: currentIndex + 1 });
  };

  const handlePrev = () => {
    animatePress();
    if (currentIndex > 0)
      flatListRef.current.scrollToIndex({ index: currentIndex - 1 });
  };

  const handleSkip = async () => {
    animatePress();
    await AsyncStorage.setItem("onboardSeen", "true");
    navigation.replace("Login");
  };

  const handleScroll = (event) => {
    const x = event.nativeEvent.contentOffset.x;
    setCurrentIndex(Math.round(x / width));
  };

  const renderItem = ({ item, index }) => {
    const inputRange = [
      (index - 1) * width,
      index * width,
      (index + 1) * width,
    ];
    const opacity = scrollX.interpolate({ inputRange, outputRange: [0, 1, 0] });

    const translateYTitle = scrollX.interpolate({
      inputRange,
      outputRange: [
        item.layout.titleY + 30,
        item.layout.titleY,
        item.layout.titleY + 30,
      ],
    });

    const translateYDesc = scrollX.interpolate({
      inputRange,
      outputRange: [
        item.layout.descY + 30,
        item.layout.descY,
        item.layout.descY + 30,
      ],
    });

    const alignStyle =
      item.layout.align === "left"
        ? { alignSelf: "flex-start", textAlign: "left" }
        : item.layout.align === "right"
        ? { alignSelf: "flex-end", textAlign: "right" }
        : { alignSelf: "right", textAlign: "right" };

    return (
      <View style={[styles.slide, { width }]}>
        <FastImage
          source={item?.image}
          style={{
            height: 240,
            width: 280,
            marginBottom: 20,
          }}
          resizeMode={FastImage.resizeMode.contain}
        />

        <Animated.Text
          style={[
            styles.title,
            alignStyle,
            {
              opacity,
              transform: [{ translateY: translateYTitle }],
            },
          ]}
        >
          {item.title}
        </Animated.Text>

        <Animated.Text
          style={[
            styles.desc,
            alignStyle,
            {
              opacity,
              transform: [{ translateY: translateYDesc }],
            },
          ]}
        >
          {item.desc}
        </Animated.Text>
      </View>
    );
  };
  const renderItemV2 = ({ item, index }) => {
    const inputRange = [
      (index - 1) * width,
      index * width,
      (index + 1) * width,
    ];
    const opacity = scrollX.interpolate({ inputRange, outputRange: [0, 1, 0] });

    const translateYTitle = scrollX.interpolate({
      inputRange,
      outputRange: [
        item.layout.titleY + 30,
        item.layout.titleY,
        item.layout.titleY + 30,
      ],
    });

    const translateYDesc = scrollX.interpolate({
      inputRange,
      outputRange: [
        item.layout.descY + 30,
        item.layout.descY,
        item.layout.descY + 30,
      ],
    });

    const alignStyle = "left";

    return (
      <View style={[styles.slideV2, { width }]}>
        <FastImage
          source={item?.image}
          style={{
            height: 240,
            width: 140,
            marginBottom: 32,
          }}
          resizeMode={FastImage.resizeMode.contain}
        />

        <Animated.Text
          style={[
            styles.title,
            alignStyle,
            {
              opacity,
              transform: [{ translateY: translateYTitle }],
            },
            {
              fontSize: 24,
            },
          ]}
        >
          {item.title}
        </Animated.Text>

        <Animated.Text
          style={[
            styles.desc,
            alignStyle,
            {
              opacity,
              transform: [{ translateY: translateYDesc }],
            },
          ]}
        >
          {item.desc}
        </Animated.Text>
      </View>
    );
  };
  const bgColor = bgAnim.interpolate({
    inputRange: slides.map((_, i) => i),
    outputRange: slides.map((s) => s.bgColor[0]),
  });

  const bgColor2 = bgAnim.interpolate({
    inputRange: slides.map((_, i) => i),
    outputRange: slides.map((s) => s.bgColor[1]),
  });

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View
        style={[StyleSheet.absoluteFill, { backgroundColor: bgColor }]}
      />
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          { opacity: 0.6, backgroundColor: bgColor2 },
        ]}
      />

      <TouchableOpacity style={styles.skipBtn} onPress={handleSkip}>
        <Text style={styles.skipText}>Skip</Text>
      </TouchableOpacity>

      <Animated.View
        style={[
          styles.wave,
          {
            transform: [{ translateY: waveAnim }],
            backgroundColor: "rgba(255,255,255,0.35)",
          },
        ]}
      />

      {isLandscape ? (
        <>
          <View style={{ flexDirection: "row" }}>
            <View style={{ width: "60%" }}>
              <Animated.FlatList
                ref={flatListRef}
                data={slides}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                renderItem={renderItemV2}
                keyExtractor={(item) => item.id}
                onMomentumScrollEnd={handleScroll}
                onScroll={Animated.event(
                  [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                  { useNativeDriver: false },
                )}
              />
            </View>

            <View
              style={{
                width: "40%",
                justifyContent: "flex-end",
                bottom: 0,
              }}
            >
              <>
                <View style={styles.dotsContainer}>
                  {slides.map((_, index) => {
                    const isActive = index === currentIndex;
                    return (
                      <View
                        key={index}
                        style={[
                          styles.dot,
                          isActive ? styles.activeDot : styles.inactiveDot,
                        ]}
                      />
                    );
                  })}
                </View>

                <View style={styles.bottomBar}>
                  {currentIndex > 0 ? (
                    <Animated.View
                      style={{ transform: [{ scale: scaleAnim }] }}
                    >
                      <Pressable style={styles.circleBtn} onPress={handlePrev}>
                        <MaterialIcons
                          name="arrow-back"
                          size={24}
                          color="#444"
                        />
                      </Pressable>
                    </Animated.View>
                  ) : (
                    <View style={{ width: 55 }} />
                  )}

                  {currentIndex < slides.length - 1 ? (
                    <Animated.View
                      style={{ transform: [{ scale: scaleAnim }] }}
                    >
                      <Pressable style={styles.circleBtn} onPress={handleNext}>
                        <MaterialIcons
                          name="arrow-forward"
                          size={24}
                          color="#444"
                        />
                      </Pressable>
                    </Animated.View>
                  ) : (
                    <Animated.View
                      style={{ transform: [{ scale: scaleAnim }] }}
                    >
                      <Pressable
                        style={[
                          styles.circleBtn,
                          {
                            backgroundColor: ERP_COLOR_CODE.ERP_APP_COLOR,
                          },
                        ]}
                        onPress={handleSkip}
                      >
                        <MaterialIcons name="done-all" size={26} color="#fff" />
                      </Pressable>
                    </Animated.View>
                  )}
                </View>
              </>
            </View>
          </View>
        </>
      ) : (
        <>
          <Animated.FlatList
            ref={flatListRef}
            data={slides}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
            onMomentumScrollEnd={handleScroll}
            onScroll={Animated.event(
              [{ nativeEvent: { contentOffset: { x: scrollX } } }],
              { useNativeDriver: false },
            )}
          />

          <View style={styles.dotsContainer}>
            {slides.map((_, index) => {
              const isActive = index === currentIndex;
              return (
                <View
                  key={index}
                  style={[
                    styles.dot,
                    isActive ? styles.activeDot : styles.inactiveDot,
                  ]}
                />
              );
            })}
          </View>

          <View style={styles.bottomBar}>
            {currentIndex > 0 ? (
              <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
                <Pressable style={styles.circleBtn} onPress={handlePrev}>
                  <MaterialIcons name="arrow-back" size={24} color="#444" />
                </Pressable>
              </Animated.View>
            ) : (
              <View style={{ width: 55 }} />
            )}

            {currentIndex < slides.length - 1 ? (
              <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
                <Pressable style={styles.circleBtn} onPress={handleNext}>
                  <MaterialIcons name="arrow-forward" size={24} color="#444" />
                </Pressable>
              </Animated.View>
            ) : (
              <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
                <Pressable
                  style={[
                    styles.circleBtn,
                    {
                      backgroundColor: ERP_COLOR_CODE.ERP_APP_COLOR,
                    },
                  ]}
                  onPress={handleSkip}
                >
                  <MaterialIcons name="done-all" size={26} color="#fff" />
                </Pressable>
              </Animated.View>
            )}
          </View>
        </>
      )}
    </SafeAreaView>
  );
};

export default Onboarding;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  wave: {
    position: "absolute",
    bottom: -height * 0.15,
    width: width * 2,
    height: height * 0.45,
    borderTopLeftRadius: width,
    borderTopRightRadius: width,
    alignSelf: "center",
  },
  slideV2: {
    paddingHorizontal: 35,
  },
  slide: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 35,
  },

  title: {
    fontSize: 34, 
    color: "#1e1e1e",
    fontFamily: "Handlee-Regular",
  },

  desc: {
    fontSize: 17,
    color: "#333",
    fontFamily: "Handlee-Regular",
  },

  dotsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 10,
    marginBottom: 20,
  },

  dot: { width: 10, height: 10, borderRadius: 5, marginHorizontal: 6 },
  activeDot: { backgroundColor: ERP_COLOR_CODE.ERP_APP_COLOR, width: 22 },
  inactiveDot: { backgroundColor: "#bbb" },

  skipBtn: {
    marginTop: Platform.OS === "ios" ? 42 : 12,
    alignSelf: "flex-end",
    padding: 15,
    zIndex: 10,
  },
  skipText: {
    color: ERP_COLOR_CODE.ERP_APP_COLOR,
    fontWeight: "700",
    fontSize: 16,
  },

  bottomBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 35,
    paddingBottom: 30,
  },
  circleBtn: {
    width: 46,
    height: 46,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
});
