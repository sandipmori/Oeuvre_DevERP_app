
import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Animated,
  Easing,
  Platform,
  StyleSheet,
  View,
  Text,
} from "react-native";

import {
  createBottomTabNavigator,
} from "@react-navigation/bottom-tabs";

import { ERP_COLOR_CODE } from "../utils/constants";
import { useAppSelector } from "../store/hooks";

import AnimatedTabIcon from "../components/tab_icon/AnimatedTabIcon";
import useTranslations from "../hooks/useTranslations";
import { getAppThemeColors } from "../constants/appTheme";

const Tab = createBottomTabNavigator();

const TAB_BAR_HEIGHT = 70;
const PILL_SIZE = 56;
const PILL_TOP = -30;

type TabScreenProps = {
  hideTab: boolean;
  setHideTab: React.Dispatch<React.SetStateAction<boolean>>;
  type?: string;
  headerText?: string;
  searchPlaceholder?: string;
};

const HomeTabScreen = (props: TabScreenProps) => {
  const Screen =
    require("../screens/dashboard/tabs/home/HomeTab").default;

  return <Screen {...props} />;
};

const ProfileTabScreen = (_props: TabScreenProps) => {
  const Screen =
    require("../screens/dashboard/tabs/profile/ProfileTab").default;

  return <Screen />;
};

const MenuTabScreen = (props: TabScreenProps) => {
  const Screen =
    require("../screens/dashboard/tabs/MenuTab/MenuTab").default;

  return <Screen {...props} />;
};

const TabNavigator = () => {
  const theme = useAppSelector(
    (state) => state.theme.mode
  );

  const appBottomMenuList = useAppSelector(
    (state) => state.auth.appBottomMenuList
  );

  const { t } = useTranslations();

  const [hidden, setHidden] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [tabBarWidth, setTabBarWidth] = useState(0);

  const translateX = useRef(new Animated.Value(0)).current;
  const pillScale = useRef(new Animated.Value(1)).current;

  const isDark = theme === "dark";
  const isTV = Platform.isTV;

  const themeColors = getAppThemeColors(theme);

  const colors = {
    background: themeColors.surface,
    border: themeColors.border,
    active: ERP_COLOR_CODE.ERP_APP_COLOR,
    inactive: isDark
      ? themeColors.secondaryText
      : "#929BAB",
    header: isDark
      ? "#101318"
      : ERP_COLOR_CODE.ERP_APP_COLOR,
    shadow: "#000000",
  };

  const navigationItems = useMemo(
    () =>
      (appBottomMenuList || []).map((item) => ({
        name: item?.name,
        type: item?.code,
        icon: item?.iconname?.toLowerCase(),
        label: item?.name,
      })),
    [appBottomMenuList]
  );

  const tabConfig = useMemo(
    () => [
      {
        name: t("navigation.home"),
        component: HomeTabScreen,
        icon: "home",
        label: t("navigation.home"),
      },
      {
        name: t("navigation.profile"),
        component: ProfileTabScreen,
        icon: "person",
        label: t("navigation.profile"),
      },
    ],
    [t]
  );

  const menuItems =
    navigationItems.length > 0
      ? navigationItems
      : tabConfig;

  const tabWidth =
    menuItems.length > 0
      ? tabBarWidth / menuItems.length
      : 0;

  // Animate shared pill whenever active tab changes
  useEffect(() => {
    if (!tabBarWidth || !tabWidth || isTV) {
      return;
    }

    const targetX =
      selectedIndex * tabWidth +
      tabWidth / 2 -
      PILL_SIZE / 2;

    Animated.parallel([
      Animated.spring(translateX, {
        toValue: targetX,
        friction: 7,
        tension: 65,
        useNativeDriver: true,
      }),

      Animated.sequence([
        Animated.timing(pillScale, {
          toValue: 0.88,
          duration: 100,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),

        Animated.spring(pillScale, {
          toValue: 1,
          friction: 5,
          tension: 100,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [
    selectedIndex,
    tabBarWidth,
    tabWidth,
    translateX,
    pillScale,
    isTV,
  ]);

  const renderScreen = (
    item: any,
    Component: any
  ) => {
    if (Component) {
      return (
        <Component
          hideTab={hidden}
          setHideTab={setHidden}
        />
      );
    }

    return (
      <MenuTabScreen
        hideTab={hidden}
        setHideTab={setHidden}
        type={item.type}
        headerText={item.label}
        searchPlaceholder={`Search ${item.label}`}
      />
    );
  };

  const renderTabOptions = (item: any, index: number) => ({
    tabBarLabel: ({ focused, color }: any) => (
      <View
        style={[
          styles.labelContainer,
          focused && styles.focusedLabelContainer,
        ]}
      >
        {focused && (
          <Text
            numberOfLines={1}
            style={[
              styles.tabLabel,
              { color },
              { bottom: 12 },
            ]}
          >
            {item.label}
          </Text>
        )}
      </View>
    ),

    title: item.label,
    headerTitle: item.label,
    headerShown: true,

    tabBarShowLabel: true,

    tabBarIcon: ({ color, focused }: any) => (
      <View style={styles.iconContainer}>
        <AnimatedTabIcon
          name={item.icon}
          color={focused ? "#FFFFFF" : color}
          size={23}
          focused={focused}
        />
      </View>
    ),
  });

  // Custom tab bar
  const renderCustomTabBar = ({
    state,
    descriptors,
    navigation,
  }: any) => {
    const currentIndex = state.index;

    return (
      <View
        onLayout={(event) => {
          setTabBarWidth(event.nativeEvent.layout.width);
        }}
        style={[
          styles.tabBar,
          {
            display: hidden ? "none" : "flex",
            backgroundColor: ERP_COLOR_CODE.ERP_APP_COLOR ,
            elevation: 10
          },
        ]}
      >
        {/* Shared moving pill */}

        {!isTV && tabWidth > 0 && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.activePill,
              {
                backgroundColor: colors.active,
                transform: [
                  { translateX },
                  { scale: pillScale },
                ],
                borderColor : isDark ? '#000' : '#fff'
              },
            ]}
          >
            <AnimatedTabIcon
              name={menuItems[currentIndex]?.icon}
              color="#FFFFFF"
              size={23}
              focused={true}
            />
          </Animated.View>
        )}

        {/* Tab items */}

        <View style={styles.tabRow}>
          {state.routes.map((route: any, index: number) => {
            const focused = currentIndex === index;

            const options = descriptors[route.key].options;

            const item = menuItems[index];

            const color = focused
              ? colors.active
              : colors.inactive;

            const label =
              options.tabBarLabel !== undefined
                ? item?.label
                : route.name;

            const onPress = () => {
              const event = navigation.emit({
                type: "tabPress",
                target: route.key,
                canPreventDefault: true,
              });

              if (!focused && !event.defaultPrevented) {
                navigation.navigate(route.name, route.params);
              }
            };

            return (
              <View
                key={route.key}
                style={styles.tabItem}
              >
                <View
                  style={[
                    styles.iconContainer,
                    focused && styles.focusedIconContainer,
                  ]}
                >
                  {focused && !isTV ? null : (
                    <AnimatedTabIcon
                      name={item?.icon}
                      color={color}
                      size={32}
                      focused={focused}
                    />
                  )}
                </View>

                {focused && (
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.tabLabel,
                      {
                        color: '#fff',
                        bottom: 12,
                      },
                    ]}
                  >
                    {label}
                  </Text>
                )}

                <View
                  style={StyleSheet.absoluteFill}
                  onTouchEnd={onPress}
                />
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  return (
    <Tab.Navigator
      tabBar={renderCustomTabBar}
      screenListeners={({ navigation }) => ({
        state: (event) => {
          const index =
            event.data.state?.index ?? 0;

          setSelectedIndex(index);
        },
      })}
      screenOptions={{
        headerShown: true,
        headerTitleAlign: "left",
        lazy: true,

        tabBarActiveTintColor: colors.active,
        tabBarInactiveTintColor: colors.inactive,

        headerStyle: {
          backgroundColor: colors.header,
          height: Platform.OS === "android" ? 48 : undefined,
        },

        headerTintColor: "#FFFFFF",

        headerTitleStyle: {
          fontSize: 17,
          fontWeight: "700",
        },
        
      }}
    >
      {menuItems.map((item: any, index: number) => {
        const normalizedName =
          item.name?.toLowerCase().trim();

        const Component =
          normalizedName === "home"
            ? HomeTabScreen
            : normalizedName === "profile"
              ? ProfileTabScreen
              : item.component || null;

        return (
          <Tab.Screen
            key={`${item.name}-${index}`}
            name={item.name}
            options={renderTabOptions(item, index)}
          >
            {() => renderScreen(item, Component)}
          </Tab.Screen>
        );
      })}
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: Platform.OS === "ios" ? 0 : 10,
    height: TAB_BAR_HEIGHT,
    paddingBottom: Platform.OS === "ios" ? 8 : 5,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: "visible",
    elevation: 10,
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.10,
    shadowRadius: 10, 
  },

  tabRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },

  tabItem: {
    flex: 1,
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },

  iconContainer: {
    width: 64,
    height: 48,
    justifyContent: "center",
    alignItems: "center",
  },

  focusedIconContainer: {
    opacity: 0,
  },

  activePill: {
    position: "absolute",
    top: PILL_TOP,
    left: 0,
    width: PILL_SIZE,
    height: PILL_SIZE,
    borderRadius: PILL_SIZE / 2,
    justifyContent: "center",
    alignItems: "center",
    zIndex: -100,
    elevation: 12,
    borderWidth: 4,
    borderColor: '#fff',
  },

  labelContainer: {
    marginBottom: 0,
  },

  focusedLabelContainer: {
    marginBottom: 10,
  },

  tabLabel: {
    position: "absolute",
    fontSize: 11,
    fontWeight: "600",
    marginTop: 12,
    marginBottom: 2,
    textAlign: "center",
  },
});

export default TabNavigator;