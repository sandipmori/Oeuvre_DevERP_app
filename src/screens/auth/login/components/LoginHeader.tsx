import React, { useEffect, useRef } from "react";

import {
  Image,
  Text,
  Animated,
  View,
  useWindowDimensions,
  Easing,
} from "react-native";

import { styles } from "../login_style";
import { ERP_GIF, ERP_ICON } from "../../../../assets";
import FastImage from "react-native-fast-image";
import { ERP_COLOR_CODE } from "../../../../utils/constants";

const LoginHeader = ({
  isAddingAccount,
  t,
  isFromBottom = false,
}: {
  isAddingAccount: boolean;
  t: any;
  isFromBottom?: boolean;
}) => {
  const { width } = useWindowDimensions();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(25)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;

  // Transit Mixer driving animation
  const driveAnim = useRef(new Animated.Value(0)).current;

  // Header entrance animation
  useEffect(() => {
    fadeAnim.setValue(0);
    slideAnim.setValue(isFromBottom ? 15 : 25);
    scaleAnim.setValue(0.95);

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),

      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),

      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 80,
        useNativeDriver: true,
      }),
    ]).start();
  }, [isAddingAccount, isFromBottom]);

  // Transit Mixer: Right to Left Slow Driving
  useEffect(() => {
    if (!isFromBottom) {
      driveAnim.stopAnimation();
      driveAnim.setValue(0);
      return;
    }

    driveAnim.setValue(0);

    const driveAnimation = Animated.loop(
      Animated.timing(driveAnim, {
        toValue: 1,
        duration: 4500,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    driveAnimation.start();

    return () => {
      driveAnimation.stop();
      driveAnim.stopAnimation();
    };
  }, [isFromBottom, width]);

  const driveTranslateX = driveAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [width + 220, -220],
  });

  // Bottom Transit Mixer Section
  if (isFromBottom) {
    return (
      <View
        style={{
          width: "100%",
          height: 150,
          marginTop: 20,
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
        }}
      >
        <FastImage
          source={ERP_GIF.TM2}
          style={{
            width: 260,
            height: 260,
            marginBottom: 10,
          }}
          resizeMode="contain"
        />
      </View>
    );
  }

  // Top Branding Section
  return (
    <Animated.View
      style={{
        width: "100%",
        alignItems: "center",
        opacity: fadeAnim,
        transform: [
          { translateY: slideAnim },
          { scale: scaleAnim },
        ],
      }}
    >
      <View>
        
        <Image
          source={ERP_ICON.APP_LOGO}
          style={{
            height: 120,
            width: 150,
            marginVertical: 24
          }}
          resizeMode="contain"
        />
      </View>

      <Text
        style={{
          color: "#000",
          fontSize: 22,
          fontWeight: "900",
          fontFamily: "Handlee-Regular",
        }}
      >
        {isAddingAccount
          ? t("auth.addAccount")
          : t("auth.welcomeDevERP")}
      </Text>

      

      <View
        style={{
          width: 100,
          height: 4,
          backgroundColor: ERP_COLOR_CODE.ERP_APP_COLOR,
          borderTopLeftRadius: 10,
          borderTopRightRadius: 10,
          marginTop: 22
         }}
      />
    </Animated.View>
  );
};

export default LoginHeader;
