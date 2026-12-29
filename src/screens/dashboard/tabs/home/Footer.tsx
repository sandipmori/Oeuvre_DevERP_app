
import React, {
  useRef,
  useEffect,
  useState,
  useMemo,
} from "react";

import {
  Animated,
  Text,
  View,
  StyleSheet,
  Modal,
  Pressable,
  TouchableOpacity,
  ScrollView,
} from "react-native";

import AutoHeightWebView from "../../page/components/AutoHeightWebView";
import TranslatedText from "./TranslatedText";
import MaterialIcons from "@react-native-vector-icons/material-icons";

import { useAppDispatch, useAppSelector } from "../../../../store/hooks";
import { setBirthdayUsers } from "../../../../store/slices/auth/authSlice";

// =====================================================
// BIRTHDAY FOOTER
// =====================================================

const MarqueeFooter = ({ html }: any) => {
  const dispatch = useAppDispatch();

  const { user, birthdayUsers = [] } = useAppSelector(
    (state) => state?.auth
  );

  const theme = useAppSelector(
    (state) => state?.theme.mode
  );

  const isDark = theme === "dark";

  const [visible, setVisible] = useState(false);

  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  const previousModalKeyRef = useRef("");

  // ---------------------------------------------------
  // COLORS
  // ---------------------------------------------------

  const colors = {
    card: isDark ? "#202024" : "#FFFFFF",
    background: isDark ? "#29292E" : "#FFF8EF",
    border: isDark ? "#414147" : "#F2DFC5",
    text: isDark ? "#FFFFFF" : "#283344",
    secondary: isDark ? "#A1A1AA" : "#7B8494",
    orange: "#F29B38",
    divider: isDark ? "#3C3C42" : "#F0E7DD",
  };

  // ---------------------------------------------------
  // EXTRACT BIRTHDAY USERS
  // ---------------------------------------------------

  const users = useMemo(() => {
    if (!html) return [];

    const cleanText = String(html)
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/happy birthday/gi, "");

    return cleanText
      .split("•")
      .map((item: string) =>
        item
          .replace(/\./g, "")
          .replace(/\s+/g, " ")
          .trim()
      )
      .filter(Boolean);
  }, [html]);

  const usersKey = useMemo(
    () => [...users].sort().join("|"),
    [users]
  );

  const reduxUsersKey = useMemo(
    () => [...birthdayUsers].sort().join("|"),
    [birthdayUsers]
  );

  // ---------------------------------------------------
  // UPDATE REDUX
  // ---------------------------------------------------

  useEffect(() => {
    if (usersKey !== reduxUsersKey) {
      dispatch(setBirthdayUsers(users));
    }
  }, [usersKey, reduxUsersKey, dispatch]);

  // ---------------------------------------------------
  // OPEN MODAL ANIMATION
  // ---------------------------------------------------

  const openModal = () => {
    scaleAnim.setValue(0.85);
    opacityAnim.setValue(0);

    setVisible(true);

    Animated.parallel([
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }),

      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 7,
        tension: 60,
        useNativeDriver: true,
      }),
    ]).start();
  };

  // ---------------------------------------------------
  // AUTOMATIC BIRTHDAY MODAL
  // ---------------------------------------------------

  useEffect(() => {
    if (!users.length || usersKey === reduxUsersKey) {
      return;
    }

    const modalKey = `${user?.id || "user"}_${usersKey}`;

    if (previousModalKeyRef.current === modalKey) {
      return;
    }

    previousModalKeyRef.current = modalKey;

    openModal();

  }, [usersKey, reduxUsersKey, user?.id]);

  // ---------------------------------------------------
  // CLOSE MODAL
  // ---------------------------------------------------

  const closeModal = () => {
    Animated.parallel([
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),

      Animated.timing(scaleAnim, {
        toValue: 0.85,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setVisible(false);
    });
  };

  if (!users.length) return null;

  // ---------------------------------------------------
  // UI
  // ---------------------------------------------------

  return (
    <>
      {/* =============================================
          BIRTHDAY ANNOUNCEMENT
      ============================================= */}

      <TouchableOpacity
        activeOpacity={0.8}
        onPress={openModal}
        style={[
          styles.announcement,
          {
            backgroundColor: colors.background,
            borderColor: colors.border,
          },
        ]}
      >
        {/* ICON */}
        <View style={styles.birthdayIcon}>
          <MaterialIcons
            name="cake"
            size={21}
            color="#FFFFFF"
          />
        </View>

        {/* CONTENT */}
        <View style={{ flex: 1 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: "700",
                color: colors.text,
              }}
            >
              Today's Birthdays
            </Text>

            <View style={styles.countBadge}>
              <Text style={styles.countText}>
                {users.length}
              </Text>
            </View>
          </View>

          <Text
            numberOfLines={1}
            style={{
              fontSize: 11,
              marginTop: 3,
              color: colors.secondary,
            }}
          >
            {users.join(", ")}
          </Text>
        </View>

        {/* VIEW ICON */}
        <MaterialIcons
          name="chevron-right"
          size={22}
          color={colors.secondary}
          style={{ marginLeft: 5 }}
        />
      </TouchableOpacity>

      {/* =============================================
          BIRTHDAY MODAL
      ============================================= */}

      <Modal
        transparent
        visible={visible}
        animationType="none"
        statusBarTranslucent
        onRequestClose={closeModal}
      >
        <View style={styles.overlay}>

          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={closeModal}
          />

          <Animated.View
            style={[
              styles.modalContainer,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                opacity: opacityAnim,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >

            {/* MODAL HEADER */}
            <View style={styles.modalHeader}>

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  flex: 1,
                }}
              >
                <View style={styles.modalIcon}>
                  <MaterialIcons
                    name="cake"
                    size={24}
                    color="#FFFFFF"
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.modalTitle,
                      { color: colors.text },
                    ]}
                  >
                    Today's Birthdays
                  </Text>

                  <Text
                    style={[
                      styles.modalSubtitle,
                      { color: colors.secondary },
                    ]}
                  >
                    Celebrate your teammates 🎉
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={closeModal}
                style={[
                  styles.closeButton,
                  { backgroundColor: colors.background },
                ]}
              >
                <MaterialIcons
                  name="close"
                  size={19}
                  color={colors.secondary}
                />
              </TouchableOpacity>

            </View>

            {/* COUNT SUMMARY */}
            <View
              style={[
                styles.summaryBox,
                { backgroundColor: colors.background },
              ]}
            >
              <MaterialIcons
                name="celebration"
                size={20}
                color={colors.orange}
              />

              <Text
                style={{
                  marginLeft: 8,
                  fontSize: 12,
                  color: colors.text,
                  fontWeight: "600",
                }}
              >
                {users.length} teammate
                {users.length > 1 ? "s" : ""} celebrating today
              </Text>
            </View>

            {/* USER LIST */}
            <ScrollView
              style={{ maxHeight: 280 }}
              showsVerticalScrollIndicator={false}
            >
              {users.map((name: string, index: number) => (
                <View
                  key={`${name}-${index}`}
                  style={[
                    styles.userRow,
                    {
                      borderBottomColor: colors.divider,
                    },
                  ]}
                >
                  <View style={styles.userAvatar}>
                    <Text style={styles.avatarText}>
                      {name.charAt(0).toUpperCase()}
                    </Text>
                  </View>

                  <Text
                    style={{
                      flex: 1,
                      fontSize: 13,
                      fontWeight: "600",
                      color: colors.text,
                    }}
                  >
                    {name}
                  </Text>

                  <MaterialIcons
                    name="cake"
                    size={19}
                    color={colors.orange}
                  />
                </View>
              ))}
            </ScrollView>

            {/* FOOTER */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={closeModal}
              style={styles.doneButton}
            >
              <Text style={styles.doneButtonText}>
                Done
              </Text>
            </TouchableOpacity>

          </Animated.View>
        </View>
      </Modal>
    </>
  );
};

// =====================================================
// MAIN FOOTER COMPONENT
// =====================================================

const Footer = ({
  footer,
  index,
  accentColors,
  isHorizontal,
  isFromMenu,
  textColor,
  isFromListPage,
  isForChart,
  chartType,
  theme,
}: any) => {

  const isHTML =
    typeof footer === "string" &&
    /<[^>]+>/.test(footer);

  const isMarquee =
    typeof footer === "string" &&
    /<marquee[\s>]/i.test(footer);

  if (isMarquee) {
    return <MarqueeFooter html={footer} />;
  }

  if (isHTML) {
    return (
      <AutoHeightWebView
        isFromListPage={isFromListPage}
        textColor={textColor}
        isHorizontal={isHorizontal}
        isFromMenu={isFromMenu}
        isFromPage={false}
        html={footer}
        isForChart={isForChart}
        chartType={chartType}
        accentColors={accentColors}
        theme={theme}
      />
    );
  }

  return (
    <TranslatedText
      style={{
        color: theme !== "dark" ? '#000' : textColor || accentColors[index % accentColors.length],
        fontSize: 13,
        fontWeight: "600",
      }}
      text={footer}
      numberOfLines={1}
    />
  );
};

export default Footer;

// =====================================================
// STYLES
// =====================================================

const styles = StyleSheet.create({

  // Announcement
  announcement: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 9,
    borderWidth: 1,
    marginVertical: 3,
  },

  birthdayIcon: {
    width: 36,
    height: 36,
    borderRadius: 9,
    backgroundColor: "#F29B38",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },

  countBadge: {
    backgroundColor: "#F29B38",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },

  countText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
  },

  // Modal
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  modalContainer: {
    width: "100%",
    maxWidth: 420,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    elevation: 15,
  },

  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },

  modalIcon: {
    width: 46,
    height: 46,
    borderRadius: 13,
    backgroundColor: "#F29B38",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  modalTitle: {
    fontSize: 17,
    fontWeight: "700",
  },

  modalSubtitle: {
    fontSize: 11,
    marginTop: 4,
  },

  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },

  summaryBox: {
    flexDirection: "row",
    alignItems: "center",
    padding: 11,
    borderRadius: 9,
    marginBottom: 10,
  },

  userRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 11,
    borderBottomWidth: 0.7,
  },

  userAvatar: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "#FFF0DD",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },

  avatarText: {
    color: "#E58A24",
    fontSize: 14,
    fontWeight: "700",
  },

  doneButton: {
    marginTop: 15,
    paddingVertical: 12,
    backgroundColor: "#F29B38",
    borderRadius: 9,
    alignItems: "center",
  },

  doneButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
});
