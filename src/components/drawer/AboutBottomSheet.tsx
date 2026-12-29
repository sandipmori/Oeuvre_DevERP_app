
import MaterialIcons from "@react-native-vector-icons/material-icons";
import React, { useEffect, useRef, useMemo } from "react";

import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Animated,
  Linking,
  ScrollView,
  Image,
  useWindowDimensions,
  Alert,
} from "react-native";

import { ERP_COLOR_CODE } from "../../utils/constants";
import { ERP_ICON } from "../../assets";
import { useAppSelector } from "../../store/hooks";
import { styles } from "./about_style.ts";

type Props = {
  visible: boolean;
  onClose: () => void;
};

const AboutBottomSheet: React.FC<Props> = ({
  visible,
  onClose,
}) => {
  const { height, width } = useWindowDimensions();

  const isLandscape = width > height;
  const theme = useAppSelector((state) => state?.theme.mode);
  const isDark = theme === "dark";

  const primaryColor = ERP_COLOR_CODE.ERP_APP_COLOR;

  /* ================= COLORS ================= */

  const colors = useMemo(
    () => ({
      background: isDark ? "#101318" : "#F5F7FB",
      surface: isDark ? "#1B2029" : "#FFFFFF",
      text: isDark ? "#FFFFFF" : "#202938",
      secondaryText: isDark ? "#A6ADBA" : "#778194",
      border: isDark ? "#303744" : "#E9EDF3",
      iconBackground: isDark ? "#222A36" : "#F2F5FA",
      overlay: "rgba(0,0,0,0.55)",
    }),
    [isDark]
  );

  /* ================= ANIMATION ================= */

  const translateY = useRef(
    new Animated.Value(500)
  ).current;

  const opacity = useRef(
    new Animated.Value(0)
  ).current;

  useEffect(() => {
    if (visible) {
      translateY.setValue(height);
      opacity.setValue(0);

      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          damping: 24,
          stiffness: 180,
          mass: 0.9,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      translateY.stopAnimation();
      opacity.stopAnimation();
    }

    return () => {
      translateY.stopAnimation();
      opacity.stopAnimation();
    };
  }, [visible, height]);

  /* ================= OPEN URL ================= */

  const open = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch (error) {

      Alert.alert(
        "Unable to Open",
        "This link could not be opened. Please try again."
      );
    }
  };

  /* ================= REUSABLE SECTION ================= */

  const Section = ({
    title,
    icon,
    children,
  }: {
    title: string;
    icon: string;
    children: React.ReactNode;
  }) => (
    <View
      style={[
        styles.sectionCard,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
    >
      <View style={styles.sectionHeader}>
        <View
          style={[
            styles.sectionIcon,
            { backgroundColor: colors.iconBackground },
          ]}
        >
          <MaterialIcons
            name={icon as any}
            size={19}
            color={primaryColor}
          />
        </View>

        <Text
          style={[
            styles.sectionTitle,
            { color: colors.text },
          ]}
        >
          {title}
        </Text>
      </View>

      {children}
    </View>
  );

  /* ================= CONTACT ROW ================= */

  const ContactRow = ({
    icon,
    iconColor,
    title,
    subtitle,
    onPress,
  }: {
    icon: string;
    iconColor: string;
    title: string;
    subtitle?: string;
    onPress?: () => void;
  }) => (
    <TouchableOpacity
      activeOpacity={onPress ? 0.7 : 1}
      disabled={!onPress}
      onPress={onPress}
      style={styles.contactRow}
    >
      <View
        style={[
          styles.contactIcon,
          {
            backgroundColor: `${iconColor}16`,
          },
        ]}
      >
        <MaterialIcons
          name={icon as any}
          size={19}
          color={iconColor}
        />
      </View>

      <View style={styles.contactInfo}>
        <Text
          style={[
            styles.contactTitle,
            { color: colors.text },
          ]}
        >
          {title}
        </Text>

        {subtitle && (
          <Text
            style={[
              styles.contactSubtitle,
              { color: colors.secondaryText },
            ]}
          >
            {subtitle}
          </Text>
        )}
      </View>

      {onPress && (
        <MaterialIcons
          name="open-in-new"
          size={15}
          color={colors.secondaryText}
        />
      )}
    </TouchableOpacity>
  );

  /* ================= SOCIAL ITEM ================= */

  const SocialItem = ({
    icon,
    title,
    color,
    onPress,
  }: {
    icon: string;
    title: string;
    color: string;
    onPress: () => void;
  }) => (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      style={[
        styles.socialItem,
        {
          backgroundColor: colors.iconBackground,
          borderColor: colors.border,
        },
      ]}
    >
      <View
        style={[
          styles.socialIcon,
          { backgroundColor: `${color}18` },
        ]}
      >
        <MaterialIcons
          name={icon as any}
          size={23}
          color={color}
        />
      </View>

      <Text
        style={[
          styles.socialText,
          { color: colors.text },
        ]}
      >
        {title}
      </Text>

      <MaterialIcons
        name="north-east"
        size={14}
        color={colors.secondaryText}
      />
    </TouchableOpacity>
  );

  /* ================= UI ================= */

  return (
    <Modal
      transparent
      visible={visible}
      supportedOrientations={["portrait", "landscape"]}
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.modalRoot}>

        {/* ================= OVERLAY ================= */}

        <Animated.View
          style={[
            styles.overlay,
            { opacity },
          ]}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={onClose}
            style={{ flex: 1 }}
          />
        </Animated.View>

        {/* ================= BOTTOM SHEET ================= */}

        <Animated.View
          style={[
            styles.sheet,
            {
              height: height * (isLandscape ? 0.92 : 0.86),
              maxHeight: height * 0.95,
              backgroundColor: colors.background,
              borderColor: colors.border,
              transform: [{ translateY }],
            },
          ]}
        >

          {/* ================= HANDLE / HEADER ================= */}

          <View style={styles.topArea}>

            <View
              style={[
                styles.handle,
                {
                  backgroundColor: isDark
                    ? "#606570"
                    : "#CBD1DB",
                },
              ]}
            />

            <View style={styles.topBar}>
              <View style={styles.topBarLeft}>
                <View
                  style={[
                    styles.topBarIcon,
                    { backgroundColor: `${primaryColor}18` },
                  ]}
                >
                  <MaterialIcons
                    name="business"
                    size={20}
                    color={primaryColor}
                  />
                </View>

                <View>
                  <Text
                    style={[
                      styles.topBarTitle,
                      { color: colors.text },
                    ]}
                  >
                    About Company
                  </Text>

                  <Text
                    style={[
                      styles.topBarSubtitle,
                      { color: colors.secondaryText },
                    ]}
                  >
                    Company information & contact
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={onClose}
                style={[
                  styles.closeButton,
                  { backgroundColor: colors.iconBackground },
                ]}
              >
                <MaterialIcons
                  name="close"
                  size={21}
                  color={colors.text}
                />
              </TouchableOpacity>
            </View>

          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            bounces={false}
            contentContainerStyle={styles.scrollContent}
          >

            {/* ================= COMPANY PROFILE ================= */}

            <View
              style={[
                styles.companyCard,
                { backgroundColor: primaryColor },
              ]}
            >
              <View style={styles.decorCircleOne} />
              <View style={styles.decorCircleTwo} />

              <View style={styles.companyLogoWrapper}>
                <Image
                  source={ERP_ICON.DEV_APP_LOGO}
                  style={styles.companyLogo}
                  resizeMode="contain"
                />
              </View>

              <View style={styles.companyInfo}>
                <Text style={styles.companyName}>
                  DevERP Solutions Pvt. Ltd.
                </Text>

                <Text style={styles.companyDescription}>
                  Business Automation & ERP
                </Text>

                <View style={styles.companyBadge}>
                  <MaterialIcons
                    name="verified"
                    size={13}
                    color="#FFFFFF"
                  />

                  <Text style={styles.companyBadgeText}>
                    DIGITAL BUSINESS SOLUTIONS
                  </Text>
                </View>
              </View>
            </View>

            {/* ================= CONTENT GRID ================= */}

            <View
              style={[
                styles.contentGrid,
                isLandscape && styles.landscapeGrid,
              ]}
            >

              {/* CONTACT */}

              <View style={styles.gridItem}>
                <Section
                  title="Contact"
                  icon="headset-mic"
                >
                  <ContactRow
                    icon="call"
                    iconColor="#16A34A"
                    title="+91 7935312554"
                    subtitle="Call our team"
                    onPress={() => open("tel:+919327940159")}
                  />

                  <View
                    style={[
                      styles.innerSeparator,
                      { backgroundColor: colors.border },
                    ]}
                  />

                  <ContactRow
                    icon="email"
                    iconColor="#E45D63"
                    title="support@deverp.com"
                    subtitle="Email support"
                    onPress={() => open("mailto:support@deverp.com")}
                  />
                </Section>
              </View>

              {/* ADDRESS */}

              <View style={styles.gridItem}>
                <Section
                  title="Office Address"
                  icon="location-on"
                >
                  <View style={styles.addressRow}>
                    <View
                      style={[
                        styles.addressIcon,
                        { backgroundColor: "#E45D6318" },
                      ]}
                    >
                      <MaterialIcons
                        name="location-on"
                        size={23}
                        color="#E45D63"
                      />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.addressTitle,
                          { color: colors.text },
                        ]}
                      >
                        Ahmedabad Office
                      </Text>

                      <Text
                        style={[
                          styles.addressText,
                          { color: colors.secondaryText },
                        ]}
                      >
                        405, 407B Primate Complex{"\n"}
                        Opp. Gormoh Hotel, Bodakdev{"\n"}
                        Ahmedabad - 380054, Gujarat, India
                      </Text>
                    </View>
                  </View>
                </Section>
              </View>

              {/* ONLINE */}

              <View style={styles.gridItem}>
                <Section
                  title="Connect Online"
                  icon="language"
                >
                  <ContactRow
                    icon="language"
                    iconColor="#2563EB"
                    title="www.deverp.com"
                    subtitle="Official Website"
                    onPress={() => open("https://www.deverp.com")}
                  />

                  <View
                    style={[
                      styles.innerSeparator,
                      { backgroundColor: colors.border },
                    ]}
                  />

                  <ContactRow
                    icon="chat"
                    iconColor="#25D366"
                    title="WhatsApp Chat"
                    subtitle="Connect with us"
                    onPress={() => open("https://wa.me/919327940159")}
                  />

                  <View
                    style={[
                      styles.innerSeparator,
                      { backgroundColor: colors.border },
                    ]}
                  />

                  <ContactRow
                    icon="video-chat"
                    iconColor="#FC6554"
                    title="YouTube"
                    subtitle="Watch our videos"
                    onPress={() => open("https://www.youtube.com/@deverp")}
                  />
                </Section>
              </View>

              {/* SOCIAL MEDIA */}

              <View style={styles.gridItem}>
                <Section
                  title="Follow Us"
                  icon="share"
                >
                  <View style={styles.socialGrid}>
                    <SocialItem
                      icon="facebook"
                      title="Facebook"
                      color="#1877F2"
                      onPress={() =>
                        open("https://www.facebook.com/DevERPSolutions#")
                      }
                    />

                    <SocialItem
                      icon="alternate-email"
                      title="X"
                      color={isDark ? "#FFFFFF" : "#000000"}
                      onPress={() => open("https://x.com/DevERP5")}
                    />

                    <SocialItem
                      icon="business"
                      title="LinkedIn"
                      color="#0A66C2"
                      onPress={() =>
                        open(
                          "https://www.linkedin.com/in/deverp-solutions-pvt-ltd-company-286598181"
                        )
                      }
                    />

                    <SocialItem
                      icon="photo-camera"
                      title="Instagram"
                      color="#E1306C"
                      onPress={() =>
                        open("https://www.instagram.com/deverp001/?hl=en")
                      }
                    />
                  </View>
                </Section>
              </View>

            </View>

            {/* ================= FOOTER ================= */}

            <View
              style={[
                styles.footer,
                { borderTopColor: colors.border },
              ]}
            >
              <Text
                style={[
                  styles.footerText,
                  { color: colors.secondaryText },
                ]}
              >
                Powered by
              </Text>

              <Text
                style={[
                  styles.footerBrand,
                  { color: primaryColor },
                ]}
              >
                DevERP Solutions Pvt. Ltd.
              </Text>

              <Text
                style={[
                  styles.footerCopyright,
                  { color: colors.secondaryText },
                ]}
              >
                © All Rights Reserved
              </Text>
            </View>

          </ScrollView>

        </Animated.View>
      </View>
    </Modal>
  );
};

export default AboutBottomSheet;
