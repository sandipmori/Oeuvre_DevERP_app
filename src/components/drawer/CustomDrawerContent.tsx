
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Animated,
  useWindowDimensions,
  Platform,
  Alert,
} from "react-native";

import {
  DrawerContentComponentProps,
  DrawerContentScrollView,
  useDrawerStatus,
} from "@react-navigation/drawer";

import { useNavigation } from "@react-navigation/native";
import MaterialIcons from "@react-native-vector-icons/material-icons";
import FastImage from "react-native-fast-image";

import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { firstLetterUpperCase } from "../../utils/helpers";
import { ERP_DRAWER_LIST } from "../../constants";
import { styles } from "./drawer_style";
import { useBaseLink } from "../../hooks/useBaseLink";
import { ERP_COLOR_CODE } from "../../utils/constants";

import ImageBottomSheetModal from "../bottomsheet/ImageBottomSheetModal";
import { useTranslation } from "react-i18next";
import TranslatedText from "../../screens/dashboard/tabs/home/TranslatedText";
import InAppReview from "react-native-in-app-review";
import AboutBottomSheet from "./AboutBottomSheet";
import { ERP_ICON } from "../../assets";
import { getERPConfigDataThunk } from "../../store/slices/auth/thunk";
import { getAppThemeColors } from "../../constants/appTheme";

const CustomDrawerContent: React.FC<DrawerContentComponentProps> = (props) => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const { t } = useTranslation();

  const drawerStatus = useDrawerStatus();

  const { height, width } = useWindowDimensions();
  const isLandscape = width > height;

  const user = useAppSelector((state) => state.auth.user);
  const appDrawerMenuList = useAppSelector(
    (state) => state.auth.appDrawerMenuList
  );

  const theme = useAppSelector((state) => state.theme.mode);
  const isDark = theme === "dark";

  const baseLink = useBaseLink();

  /* ================= STATES ================= */

  const [showAbout, setShowAbout] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [img, setImg] = useState("");
  const [imageExists, setImageExists] = useState(true);

  /* ================= COLORS ================= */

  const primaryColor = ERP_COLOR_CODE.ERP_APP_COLOR;

  const colors = useMemo(
    () => ({
      background: getAppThemeColors(theme).screen,
      surface: getAppThemeColors(theme).surface,
      surfaceSecondary: getAppThemeColors(theme).surfaceSecondary,
      text: getAppThemeColors(theme).text,
      secondaryText: getAppThemeColors(theme).secondaryText,
      border: getAppThemeColors(theme).border,
      icon: isDark ? "#A6ADBA" : "#778194",
      active: primaryColor,
      activeText: "#FFFFFF",
    }),
    [isDark, primaryColor]
  );

  /* ================= MENU LIST ================= */

  const menuList = useMemo(
    () =>
      (appDrawerMenuList.length > 0
        ? appDrawerMenuList
        : ERP_DRAWER_LIST
      ).filter((item: any) => {
        const link = String(item?.link || "").toLowerCase().trim();
        const name = String(item?.name || "").toLowerCase().trim();

        return (
          link !== "aboutus" &&
          link !== "appratting" &&
          name !== "about us" &&
          name !== "rate app"
        );
      }),
    [appDrawerMenuList]
  );

  /* ================= CURRENT ROUTE ================= */

  const currentRoute = props.state?.routes?.[props.state.index]?.name;

  /* ================= ANIMATION VALUES ================= */

  const headerTranslateY = useRef(new Animated.Value(-45)).current;
  const headerOpacity = useRef(new Animated.Value(0)).current;

  const footerTranslateY = useRef(new Animated.Value(35)).current;
  const footerOpacity = useRef(new Animated.Value(0)).current;

  // One animation value for each dynamic menu item.
  const menuAnimations = useMemo(
    () => menuList.map(() => new Animated.Value(-35)),
    [menuList]
  );

  /* ================= DRAWER ANIMATION ================= */

  useEffect(() => {
    if (drawerStatus !== "open") return;

    // Reset header
    headerTranslateY.setValue(-45);
    headerOpacity.setValue(0);

    // Reset menu
    menuAnimations.forEach((animation) => {
      animation.setValue(-35);
    });

    // Reset footer
    footerTranslateY.setValue(35);
    footerOpacity.setValue(0);

    const headerAnimation = Animated.parallel([
      Animated.timing(headerTranslateY, {
        toValue: 0,
        duration: 550,
        useNativeDriver: true,
      }),
      Animated.timing(headerOpacity, {
        toValue: 1,
        duration: 450,
        useNativeDriver: true,
      }),
    ]);

    const menuAnimation = Animated.stagger(
      65,
      menuAnimations.map((animation) =>
        Animated.timing(animation, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        })
      )
    );

    const footerAnimation = Animated.parallel([
      Animated.timing(footerTranslateY, {
        toValue: 0,
        duration: 650,
        useNativeDriver: true,
      }),
      Animated.timing(footerOpacity, {
        toValue: 1,
        duration: 450,
        useNativeDriver: true,
      }),
    ]);

    const animations = Animated.parallel([
      headerAnimation,
      menuAnimation,
      footerAnimation,
    ]);

    animations.start();

    return () => {
      animations.stop();
    };
  }, [
    drawerStatus,
    menuAnimations,
    headerTranslateY,
    headerOpacity,
    footerTranslateY,
    footerOpacity,
  ]);

  /* ================= PROFILE IMAGE ================= */

  const profileImageUrl = `${baseLink}/FileUpload/1/UserMaster/${user?.id}/profileimage.jpeg`;

  const handleProfileImage = () => {
    if (!imageExists) return;

    setImg(`${profileImageUrl}?ts=${Date.now()}`);
    setShowModal(true);
  };

  /* ================= GREETING ================= */

  const greetingMeta = useMemo(() => {
    const hour = new Date().getHours();

    if (hour < 12) {
      return {
        text: "Good Morning",
        icon: "wb-sunny",
        color: "#FFB547",
        subtitle: "Have a productive day!",
      };
    }

    if (hour < 17) {
      return {
        text: "Good Afternoon",
        icon: "light-mode",
        color: "#29B6F6",
        subtitle: "Hope you're doing great!",
      };
    }

    return {
      text: "Good Evening",
      icon: "nights-stay",
      color: "#A78BFA",
      subtitle: "Have a wonderful evening!",
    };
  }, []);

  /* ================= APP REVIEW ================= */

  const handleReview = async () => {
    try {
      if (InAppReview.isAvailable()) {
        await InAppReview.RequestInAppReview();
      } else {
      }
    } catch (error) {
      Alert.alert(
        "Error",
        "Unable to open review dialog. Please try again later."
      );
    }
  };

  /* ================= CONFIG PARSER ================= */

  const extractConfig = (raw: any) => {
    try {
      const parsedRaw =
        typeof raw === "string" ? JSON.parse(raw) : raw;

      let message = parsedRaw?.data?.message;

      if (!message) return null;

      if (typeof message === "object") {
        return message;
      }

      message = String(message).trim();

      // First try parsing valid JSON.
      try {
        return JSON.parse(message);
      } catch { }

      // Fallback for the existing key:value message format.
      message = message
        .replace(/^"+|"+$/g, "")
        .replace(/}$/, "");

      const result: any = {};

      message.split(",").forEach((pair: string) => {
        const separatorIndex = pair.indexOf(":");

        if (separatorIndex === -1) return;

        const key = pair
          .slice(0, separatorIndex)
          .replace(/[{"']/g, "")
          .trim();

        const value = pair
          .slice(separatorIndex + 1)
          .replace(/[}"']/g, "")
          .trim();

        if (!key || !value) return;

        result[key] = !isNaN(Number(value))
          ? Number(value)
          : value;
      });

      return result;
    } catch (error) {
      return null;
    }
  };

  /* ================= MENU PRESS ================= */

  const handleMenuPress = async (item: any) => {
    try {
      // About Us
      if (item?.link === "AboutUs") {
        setShowAbout(true);
        return;
      }

      // App Rating
      if (item?.link === "AppRatting") {
        handleReview();
        return;
      }

      // Attendance
      if (item?.name === "Attendance") {
        props.navigation.closeDrawer();

        navigation.navigate(item.name, {
          isFor: "Attendance",
        });

        return;
      }

      // My Attendance
      if (item?.name === "My Attendance") {
        props.navigation.closeDrawer();

        navigation.navigate("MyAttendance", {
          isFor: "MyAttendance",
        });

        return;
      }

      // Dynamic App Link
      const isAppLink =
        item?.isapplink === true ||
        String(item?.isapplink).toLowerCase() === "true";

      if (isAppLink) {
        let raw = null;

        try {
          raw = await dispatch(
            getERPConfigDataThunk({
              page: item?.url,
            })
          ).unwrap();

        } catch (error) {
        }

        const parsedConfig = extractConfig(raw);

        props.navigation.navigate("List", {
          item: {
            title: item?.name,
            name: item?.name,
            url: item?.link,
            isFromBusinessCard:
              String(item?.isfrombusinesscard).toLowerCase() === "true",
            isFromAlertCard:
              String(item?.isfromalertcard).toLowerCase() === "true",
            id: "0",
          },
          parsedConfig,
        });

        props.navigation.closeDrawer();
        return;
      }

      // Home
      if (item?.link === "home") {
        props.navigation.navigate("Home", {
          screen: "Home",
        });

        props.navigation.closeDrawer();
        return;
      }

      // Default navigation
      props.navigation.closeDrawer();
      navigation.navigate(item?.name);

    } catch (error) {
    }
  };

  /* ================= MENU ICON ================= */

  const renderMenuIcon = (
    iconName: string,
    color: string,
    active: boolean
  ) => {
    return (
      <View
        style={[
          styles.menuIconContainer,
          {
            backgroundColor: active
              ? "rgba(255,255,255,0.17)"
              : colors.surfaceSecondary,
          },
        ]}
      >
        <MaterialIcons
          name={(iconName || "apps").toLowerCase().trim() as any}
          size={21}
          color={color}
        />
      </View>
    );
  };

  /* ================= UI ================= */

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <DrawerContentScrollView
        {...props}
        showsVerticalScrollIndicator={false}
        bounces={false}
        contentContainerStyle={styles.scrollContent}
      >

        {/* ================= PROFILE HEADER ================= */}

        <Animated.View
          style={[
            styles.headerWrapper,
            {
              opacity: headerOpacity,
              transform: [{ translateY: headerTranslateY }],
            },
          ]}
        >
          <View
            style={[
              styles.profileCard,
              {
                backgroundColor: isDark ? "#1B2029" : primaryColor,
              },
            ]}
          >

            {/* Decorative circles */}
            <View style={styles.headerCircleOne} />
            <View style={styles.headerCircleTwo} />

            <View style={styles.profileTopRow}>
              <View style={styles.profileBadge}>
                <MaterialIcons
                  name="business-center"
                  size={13}
                  color="#FFFFFF"
                />
                <Text style={styles.profileBadgeText}>
                  WORKSPACE
                </Text>
              </View>

              <MaterialIcons
                name="verified-user"
                color="rgba(255,255,255,0.85)"
                size={20}
              />
            </View>

            <View style={styles.profileMainRow}>

              {/* Profile Image */}
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleProfileImage}
                style={styles.profileImageWrapper}
              >
                <FastImage
                  source={{
                    uri: `${profileImageUrl}?ts=${Date.now()}`,
                    priority: FastImage.priority.normal,
                    cache: FastImage.cacheControl.web,
                  }}
                  style={styles.profileImage}
                  onLoad={() => setImageExists(true)}
                  onError={() => setImageExists(false)}
                />

                <View style={styles.profileEditBadge}>
                  <MaterialIcons
                    name="photo-camera"
                    size={12}
                    color={primaryColor}
                  />
                </View>
              </TouchableOpacity>

              {/* User Details */}
              <View style={styles.profileInfo}>
                <TranslatedText
                  text={firstLetterUpperCase(user?.name || "User")}
                  numberOfLines={1}
                  style={styles.username}
                />

                {user?.rolename && (
                  <Text
                    numberOfLines={1}
                    style={styles.userRole}
                  >
                    {user.rolename}
                  </Text>
                )}

                {user?.mobileno && (
                  <View style={styles.profileDetailRow}>
                    <MaterialIcons
                      name="call"
                      size={13}
                      color="rgba(255,255,255,0.85)"
                    />
                    <Text
                      numberOfLines={1}
                      style={styles.profileDetailText}
                    >
                      {user.mobileno}
                    </Text>
                  </View>
                )}

                {user?.emailid && (
                  <View style={styles.profileDetailRow}>
                    <MaterialIcons
                      name="mail-outline"
                      size={13}
                      color="rgba(255,255,255,0.85)"
                    />
                    <Text
                      numberOfLines={1}
                      style={styles.profileDetailText}
                    >
                      {user?.emailid}
                    </Text>
                  </View>
                )}
              </View>

            </View>

            <View style={styles.profileBottomLine}>
              <MaterialIcons
                name="touch-app"
                size={13}
                color="rgba(255,255,255,0.8)"
              />
              <Text style={styles.profileBottomText}>
                Tap profile photo to view
              </Text>
            </View>

          </View>
        </Animated.View>

        {/* ================= GREETING ================= */}

        <View
          style={[
            styles.greetingCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <View
            style={[
              styles.greetingIcon,
              { backgroundColor: `${greetingMeta.color}20` },
            ]}
          >
            <MaterialIcons
              name={greetingMeta.icon as any}
              size={23}
              color={greetingMeta.color}
            />
          </View>

          <View style={styles.greetingInfo}>
            <Text style={[styles.greetingTitle, { color: colors.text }]}>
              {greetingMeta.text}
            </Text>

            <Text
              style={[
                styles.greetingSubtitle,
                { color: colors.secondaryText },
              ]}
            >
              {greetingMeta.subtitle}
            </Text>
          </View>
        </View>

        {/* ================= MENU SECTION ================= */}

        <View style={styles.menuSection}>

          <View style={styles.sectionHeading}>
            <Text
              style={[
                styles.sectionTitle,
                { color: colors.secondaryText },
              ]}
            >
              MENU
            </Text>

            <View
              style={[
                styles.sectionLine,
                { backgroundColor: colors.border },
              ]}
            />

            <Text
              style={[
                styles.menuCount,
                { color: colors.secondaryText },
              ]}
            >
              {menuList.length}
            </Text>
          </View>

          <View
            style={[
              styles.menuCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            {menuList.map((item: any, index: number) => {

              const isActive =
                currentRoute === item?.name ||
                (item?.link === "home" && currentRoute === "Home");

              const iconColor = isActive
                ? "#FFFFFF"
                : colors.icon;

              return (
                <Animated.View
                  key={`${item?.name || "menu"}-${index}`}
                  style={{
                    opacity: headerOpacity,
                    transform: [
                      {
                        translateX:
                          menuAnimations[index] ||
                          new Animated.Value(0),
                      },
                    ],
                  }}
                >
                  <TouchableOpacity
                    activeOpacity={0.75}
                    onPress={() => handleMenuPress(item)}
                    style={[
                      styles.drawerItem,
                      {
                        backgroundColor: isActive
                          ? primaryColor
                          : "transparent",
                      },
                    ]}
                  >

                    {/* Active indicator */}
                    {isActive && (
                      <View style={styles.activeIndicator} />
                    )}

                    {renderMenuIcon(
                      item?.iconname,
                      iconColor,
                      isActive
                    )}

                    <TranslatedText
                      text={item?.name || ""}
                      numberOfLines={1}
                      style={[
                        styles.itemLabel,
                        {
                          color: isActive
                            ? "#FFFFFF"
                            : colors.text,
                          fontWeight: isActive ? "700" : "500",
                        },
                      ]}
                    />

                    <View style={styles.menuRight}>
                      {isActive ? (
                        <MaterialIcons
                          name="chevron-right"
                          size={21}
                          color="#FFFFFF"
                        />
                      ) : (
                        <MaterialIcons
                          name="chevron-right"
                          size={19}
                          color={colors.secondaryText}
                        />
                      )}
                    </View>

                  </TouchableOpacity>

                  {index !== menuList.length - 1 && (
                    <View
                      style={[
                        styles.menuSeparator,
                        { backgroundColor: colors.border },
                      ]}
                    />
                  )}

                </Animated.View>
              );
            })}
          </View>

        </View>

        {/* ================= ABOUT / REVIEW ================= */}

        <View style={styles.bottomActions}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setShowAbout(true)}
            style={[
              styles.bottomActionItem,
              { backgroundColor: colors.surface },
            ]}
          >
            <MaterialIcons
              name="info-outline"
              size={19}
              color={colors.icon}
            />
            <Text style={[styles.bottomActionText, { color: colors.text }]}>
              About Us
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleReview}
            style={[
              styles.bottomActionItem,
              { backgroundColor: colors.surface },
            ]}
          >
            <MaterialIcons
              name="star-outline"
              size={19}
              color="#F5A623"
            />
            <Text style={[styles.bottomActionText, { color: colors.text }]}>
              Rate App
            </Text>
          </TouchableOpacity>
        </View>

        {/* ================= FOOTER ================= */}

        <Animated.View
          style={[
            styles.footerWrapper,
            {
              opacity: footerOpacity,
              transform: [{ translateY: footerTranslateY }],
            },
          ]}
        >

          {/* Company Logo */}
          {
            appDrawerMenuList.length < 5 &&  <View style={styles.companyLogoWrapper}>
            <Image
              source={{
                uri: `${baseLink}fileupload/1/InvoiceByConfig/1/logo.jpg`,
              }}
              style={styles.companyLogo}
              resizeMode="contain"
            />
          </View>
          }
         

          <View
            style={[
              styles.footerCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.footerCaption,
                { color: colors.secondaryText },
              ]}
            >
              {t("test24")}
            </Text>

            <View style={styles.footerBrandRow}>
              <Image
                source={ERP_ICON.DEV_APP_LOGO}
                style={styles.footerBrandLogo}
                resizeMode="contain"
              />

              <Text
                style={[
                  styles.footerBrandText,
                  { color: primaryColor },
                ]}
              >
                DevERP Solutions Pvt. Ltd.
              </Text>
            </View>
          </View>

        </Animated.View>

      </DrawerContentScrollView>

      {/* ================= MODALS ================= */}

      <ImageBottomSheetModal
        visible={showModal}
        onClose={() => setShowModal(false)}
        imageUrl={img}
      />

      <AboutBottomSheet
        visible={showAbout}
        onClose={() => setShowAbout(false)}
      />

    </View>
  );
};

export default CustomDrawerContent;
