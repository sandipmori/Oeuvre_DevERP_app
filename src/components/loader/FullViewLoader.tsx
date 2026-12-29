
import { View, Animated, Easing, Platform } from "react-native";
import React, { useEffect, useRef, useState } from "react";
import FastImage from "react-native-fast-image";

import { styles } from "./loader_style";
import { useAppSelector } from "../../store/hooks";
import { useTranslation } from "react-i18next";
import { ERP_COLOR_CODE } from "../../utils/constants";
import { useBaseLink } from "../../hooks/useBaseLink";
import TypingDots from "../../screens/dashboard/tabs/home/TypingDots";
import { ERP_GIF } from "../../assets";

const FullViewLoader = ({ isShowTop = true }) => {

  const { t } = useTranslation();
  const theme = useAppSelector((state) => state?.theme.mode);
  const { user } = useAppSelector((state) => state.auth);
  const baseLink = useBaseLink();
  // Company-based loader condition
  const isDevERP = user?.company_code
    ?.toLowerCase()
    ?.includes("deverp");

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateAnim = useRef(new Animated.Value(20)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const textFade = useRef(new Animated.Value(1)).current;

  const messages = [
    t("test7"),
    t("loading1"),
    t("loading2"),
    t("loading3"),
    t("loading4"),
    t("loading5"),
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  // Loading messages animation
  useEffect(() => {
    const interval = setInterval(() => {
      Animated.timing(textFade, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        setCurrentIndex((prev) => (prev + 1) % messages.length);

        Animated.timing(textFade, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }).start();
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  // Main loader animations
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(translateAnim, {
        toValue: 0,
        duration: 800,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start();

    const floatingAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(translateY, {
          toValue: -30,
          duration: 600,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 10,
          duration: 1000,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );

    const scaleAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.05,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
    );

    floatingAnimation.start();
    scaleAnimation.start();

    return () => {
      floatingAnimation.stop();
      scaleAnimation.stop();
    };
  }, []);

  return (
    <>
      {isShowTop && (
        <View
          style={{
            height: Platform.OS === "ios" ? 16 : 6,
            width: "100%",
            backgroundColor:
              theme === "dark"
                ? "#101318"
                : ERP_COLOR_CODE.ERP_APP_COLOR,
            borderBottomLeftRadius: 12,
            borderBottomRightRadius: 12,
          }}
        />
      )}

      <View
        style={[
          styles.loadingContainer,
          theme === "dark" && { backgroundColor: "black" },
          {
            justifyContent: "center",
            alignItems: "center",
          },
        ]}
      >

        {/* Conditional Loader */}
        {isDevERP ? (
          <FastImage
            source={ERP_GIF.TM2}
            style={{
              width: 360,
              height: 100,
              marginBottom: 10,
            }}
            resizeMode="contain"
          />
        ) : (
          <Animated.View
            style={{
              transform: [
                { translateY: translateY },
                { scale: scaleAnim },
              ],
            }}
          >
            <FastImage
              source={{
                uri: `${baseLink}fileupload/1/InvoiceByConfig/1/logo.jpg`,
              }}
              style={{
                width: 80,
                height: 80,
              }}
              resizeMode="contain"
            />
          </Animated.View>
        )}

        {/* Typing Dots */}
        <Animated.Text
          style={[
            styles.title,
            {
              opacity: fadeAnim,
              transform: [{ translateY: translateAnim }],
              color: theme === "dark" ? "#fff" : "#000",
              marginTop: 20,
            },
          ]}
        >
          <TypingDots visible={true} />
        </Animated.Text>

        {/* Loading Messages */}
        <Animated.Text
          style={[
            styles.subtitle,
            {
              opacity: textFade,
              color: theme === "dark" ? "#aaa" : "#555",
              marginTop: 4,
            },
          ]}
        >
          {messages[currentIndex]}
        </Animated.Text>

      </View>
    </>
  );
};

export default FullViewLoader;
