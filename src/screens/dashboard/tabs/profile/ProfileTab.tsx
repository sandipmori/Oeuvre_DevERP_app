
import React, {
  useLayoutEffect,
  useState,
  useRef,
  useCallback,
} from "react";

import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Animated,
  Easing,
  useWindowDimensions,
  Platform,
} from "react-native";

import AccountSwitcher from "./components/AccountSwitcher";
import { styles } from "./profile_style";

import {
  useFocusEffect,
  useNavigation,
} from "@react-navigation/native";

import { useAppSelector } from "../../../../store/hooks";
import { formatDateHr } from "../../../../utils/helpers";

import AddAccountScreen from "../../add_account/AddAccountScreen";
import ERPIcon from "../../../../components/icon/ERPIcon";
import MaterialIcons from "@react-native-vector-icons/material-icons";

import { useBaseLink } from "../../../../hooks/useBaseLink";
import { useTranslation } from "react-i18next";
import { ERP_COLOR_CODE } from "../../../../utils/constants";

import ProfileSection from "./ProfileSection";
import TranslatedText from "../home/TranslatedText";
import DeviceInfo from "react-native-device-info";
import UserProfileScreen from "./UserProfileScreen";

const ProfileTab = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();

  const { user, accounts } = useAppSelector(
    (state) => state.auth
  );

  const { reLoading } = useAppSelector(
    (state) => state.reloadApp
  );

  const theme = useAppSelector(
    (state) => state.theme.mode
  );

  const baseLink = useBaseLink();

  const { height, width } = useWindowDimensions();

  const isTablet =
    (Platform.OS === "ios" && Platform.isPad) ||
    DeviceInfo.isTablet() ||
    Platform.isTV;

  const isLandscape = width > height;
  const isWideLayout = isTablet || isLandscape;

  const isDark = theme === "dark";

  const [showAccountSwitcher, setShowAccountSwitcher] =
    useState(false);

  const [showAddAccount, setShowAddAccount] =
    useState(false);

  const [isSwitchAccountOpen, setIsSwitchAccountOpen] =
    useState(false);

  const [tapLoader, setTapLoader] = useState(false);

  const profileAnim = useRef(
    new Animated.Value(0)
  ).current;

  const accountAnim = useRef(
    new Animated.Value(0)
  ).current;

  const addAccountTimer = useRef<
    ReturnType<typeof setTimeout> | null
  >(null);

  const activeAccount = accounts?.find(
    (acc) => acc?.user?.id === user?.id
  );

  // ----------------------------------
  // Account Management
  // ----------------------------------

  const handleAddAccount = useCallback(() => {
    setTapLoader(true);

    if (addAccountTimer.current) {
      clearTimeout(addAccountTimer.current);
    }

    addAccountTimer.current = setTimeout(() => {
      setShowAccountSwitcher(false);
      setIsSwitchAccountOpen(true);
      setShowAddAccount(true);
      setTapLoader(false);
    }, 400);
  }, []);

  const handleDirectAddAccount = useCallback(() => {
    setTapLoader(true);
    setShowAccountSwitcher(false);
    setIsSwitchAccountOpen(false);
    setShowAddAccount(true);
  }, []);

  const handleCloseAccountSwitcher = useCallback(() => {
    setTapLoader(false);
    setShowAccountSwitcher(false);
  }, []);

  const handleCloseAddAccount = useCallback(() => {
    setTapLoader(false);
    setShowAddAccount(false);

    if (isSwitchAccountOpen) {
      setShowAccountSwitcher(true);
      setIsSwitchAccountOpen(false);
    }
  }, [isSwitchAccountOpen]);

  // ----------------------------------
  // Animation
  // ----------------------------------

  useFocusEffect(
    useCallback(() => {
      profileAnim.setValue(0);
      accountAnim.setValue(0);

      const animation = Animated.sequence([
        Animated.timing(profileAnim, {
          toValue: 1,
          duration: 350,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),

        Animated.timing(accountAnim, {
          toValue: 1,
          duration: 300,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]);

      animation.start();

      return () => {
        animation.stop();
        profileAnim.stopAnimation();
        accountAnim.stopAnimation();
      };
    }, [profileAnim, accountAnim])
  );

  // ----------------------------------
  // Header
  // ----------------------------------

  useLayoutEffect(() => {
    navigation.setOptions({
      headerStyle: {
        backgroundColor: isDark
          ? "#101318"
          : ERP_COLOR_CODE.ERP_APP_COLOR,
      },

      headerBackTitle: "",
      headerTintColor: "#FFFFFF",

      headerRight: () => (
        <View style={styles.headerActions}>
          <ERPIcon
            isLoading={tapLoader}
            name="person-add-alt"
            onPress={()=>{
              setIsSwitchAccountOpen(true);
            setShowAccountSwitcher(true);
            }}
            theme={theme}
          />

          <ERPIcon
            name="settings"
            theme={theme}
            onPress={() => navigation.navigate("Settings")}
          />
        </View>
      ),

      headerLeft: () => (
        <ERPIcon
          extSize={24}
          isMenu={true}
          name="menu"
          theme={theme}
          onPress={() => navigation.openDrawer()}
        />
      ),
    });
  }, [
    navigation,
    isDark,
    tapLoader,
    reLoading,
    handleDirectAddAccount,
  ]);

  // ----------------------------------
  // Animation Styles
  // ----------------------------------

  const profileAnimatedStyle = {
    opacity: profileAnim,
    transform: [
      {
        translateY: profileAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [25, 0],
        }),
      },
    ],
  };

  const accountAnimatedStyle = {
    opacity: accountAnim,
    transform: [
      {
        translateY: accountAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [20, 0],
        }),
      },
    ],
  };

  // ----------------------------------
  // Account Management UI
  // ----------------------------------

  const renderAccountManagement = () => (
    <Animated.View
      style={[
        styles.sectionContainer,
        accountAnimatedStyle,
        isDark && styles.darkSectionContainer,
      ]}
    >
      <View style={styles.sectionHeader}>
        <View>
          <Text
            style={[
              styles.sectionTitle,
              isDark && styles.darkText,
            ]}
          >
            {t("profile.accountManagement")}
          </Text>

          <Text style={styles.sectionDescription}>
            Manage your connected accounts
          </Text>
        </View>

        <View style={styles.sectionHeaderIcon}>
          <MaterialIcons
            name="manage-accounts"
            size={22}
            color={ERP_COLOR_CODE.ERP_APP_COLOR}
          />
        </View>
      </View>

      {/* Manage Accounts */}

      <TouchableOpacity
        activeOpacity={0.75}
        style={[
          styles.settingCard,
          isDark && styles.darkSettingCard,
        ]}
        onPress={() => {
          setIsSwitchAccountOpen(true);
          setShowAccountSwitcher(true);
        }}
      >
        <View style={styles.settingIcon}>
          <MaterialIcons
            name="group"
            size={22}
            color={ERP_COLOR_CODE.ERP_APP_COLOR}
          />
        </View>

        <View style={styles.settingInfo}>
          <Text
            style={[
              styles.settingTitle,
              isDark && styles.darkText,
            ]}
          >
            {t("profile.manageAccounts")}
          </Text>

          <Text style={styles.settingSubtitle}>
            {accounts?.length || 0}{" "}
            {t("profile.account")}
            {accounts?.length !== 1 ? "s" : ""}{" "}
            {t("profile.available")}
          </Text>
        </View>

        <View style={styles.accountCount}>
          <Text style={styles.accountCountText}>
            {accounts?.length || 0}
          </Text>
        </View>

        <MaterialIcons
          name="chevron-right"
          size={24}
          color={isDark ? "#AAAAAA" : "#777777"}
        />
      </TouchableOpacity>

      {/* Last Login */}

      {activeAccount && (
        <View
          style={[
            styles.settingCard,
            isDark && styles.darkSettingCard,
          ]}
        >
          <View style={styles.settingIcon}>
            <MaterialIcons
              name="access-time"
              size={22}
              color="#E59A23"
            />
          </View>

          <View style={styles.settingInfo}>
            <Text
              style={[
                styles.settingTitle,
                isDark && styles.darkText,
              ]}
            >
              {t("profile.lastLogin")}
            </Text>

            <TranslatedText
              numberOfLines={1}
              text={formatDateHr(
                activeAccount?.lastLoginAt,
                false
              )}
              style={styles.settingSubtitle}
            />
          </View>
        </View>
      )}
    </Animated.View>
  );

  // ----------------------------------
  // Main UI
  // ----------------------------------

  return (
    <View
      style={[
        styles.container,
        isDark && styles.darkContainer,
      ]}
    >
      <View
        style={[
          styles.topStrip,
          {
            backgroundColor: isDark
              ? "#101318"
              : ERP_COLOR_CODE.ERP_APP_COLOR,
          },
        ]}
      />

      <ScrollView
        bounces={false}
        showsVerticalScrollIndicator={false}
        style={[
          styles.scrollContainer,
          isDark && styles.darkContainer,
        ]}
        contentContainerStyle={[
          styles.scrollContent,
          isWideLayout && styles.wideScrollContent,
        ]}
      >
        <View
          style={[
            styles.contentWrapper,
            isWideLayout && styles.wideContentWrapper,
          ]}
        >
          {/* Profile Section */}
          <UserProfileScreen onEditPress={() =>
                navigation.navigate("Page", {
                  id: user?.id,
                  title: t("profile.myProfile"),
                  isFromNew: false,
                  url: "UserProfile",
                  isFromProfile: true,
                })} />
          {/* <Animated.View
            style={[
              styles.profileColumn,
              isWideLayout && styles.wideColumn,
              profileAnimatedStyle,
            ]}
          >
            <ProfileSection
              user={user}
              baseLink={baseLink}
              isWideLayout={isWideLayout}
              onEditPress={() =>
                navigation.navigate("Page", {
                  id: user?.id,
                  title: t("profile.myProfile"),
                  isFromNew: false,
                  url: "UserProfile",
                  isFromProfile: true,
                })
              }
            />
          </Animated.View> */}

          {/* Account Section */}

          {/* <View
            style={[
              styles.accountColumn,
              isWideLayout && styles.wideColumn,
            ]}
          >
            {renderAccountManagement()}
          </View> */}
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Account Switcher */}

      <AccountSwitcher
        visible={showAccountSwitcher}
        onClose={handleCloseAccountSwitcher}
        onAddAccount={handleAddAccount}
        tapLoader={tapLoader}
      />

      {/* Add Account */}

      <AddAccountScreen
        visible={showAddAccount}
        onClose={handleCloseAddAccount}
        isSwitchAccountOpen={isSwitchAccountOpen}
      />
    </View>
  );
};

export default ProfileTab;
