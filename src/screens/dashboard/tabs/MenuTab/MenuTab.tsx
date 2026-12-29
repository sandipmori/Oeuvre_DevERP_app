
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Animated,
  Dimensions,
  FlatList,
  Platform,
  SectionList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";

import {
  useFocusEffect,
  useNavigation,
} from "@react-navigation/native";

import MaterialIcons from "@react-native-vector-icons/material-icons";
import { FontAwesome } from "@react-native-vector-icons/fontawesome";

import DeviceInfo from "react-native-device-info";
import { useTranslation } from "react-i18next";

import { useAppDispatch, useAppSelector } from "../../../../store/hooks";

import {
  getERPConfigDataThunk,
  getERPMenuThunk,
} from "../../../../store/slices/auth/thunk";

import {
  setEmptyMenu,
  updateSelectedBranchIdsState,
  updateSelectedFromDateState,
  updateSelectedToDateState,
} from "../../../../store/slices/auth/authSlice";

import {
  createBookmarksTable,
  getBookmarks,
  getDBConnection,
  insertOrUpdateBookmark,
  increaseTapCount,
  createTapCountTable,
  getTopTappedMenus,
} from "../../../../utils/sqlite";

import { extractConfig, formatDateForAPI } from "../../../../utils/helpers";
import { ERP_COLOR_CODE } from "../../../../utils/constants";

import FullViewLoader from "../../../../components/loader/FullViewLoader";
import ErrorMessage from "../../../../components/error/Error";
import ERPIcon from "../../../../components/icon/ERPIcon";
import Toast from "../../../../components/Toast/Toast";
import TranslatedText from "../home/TranslatedText";
import {
  getAppThemeColors,
  ACCENT_COLORS,
  DARK_ACCENT_COLORS,
} from "../../../../constants/appTheme";
import FastImage from "react-native-fast-image";
import { ERP_GIF } from "../../../../assets";


/* -------------------------------------------------------
   TYPES
------------------------------------------------------- */

type MenuItem = {
  id: string | number;
  name: string;
  title?: string;
  url: string;
  Module?: string;
  module?: string;
  moduleMaterialIcon?: string;
  materialIcon?: string;
  icon?: string;
  app_menu_icon?: string;
  isReport?: boolean;
  [key: string]: any;
};

type MenuSection = {
  title: string;
  moduleMaterialIcon: string;
  menuCount: number;
  data: MenuItem[][];
};


/* -------------------------------------------------------
   COLORS
------------------------------------------------------- */



/* -------------------------------------------------------
   COMPONENT
------------------------------------------------------- */

const MenuTab = ({
  type,
  headerText,
  searchPlaceholder,
  setHideTab,
  hideTab,
}: any) => {

  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();

  const { width, height } = useWindowDimensions();

  const isLandscape = width > height;

  const isTablet =
    (Platform.OS === "ios" && Platform.isPad) ||
    DeviceInfo.isTablet() ||
    Platform.isTV;

  const { t } = useTranslation();

  const menu = useAppSelector((state) => state.auth.menu);
  const error = useAppSelector((state) => state.auth.error);
  const isMenuLoading = useAppSelector(
    (state) => state.auth.isMenuLoading
  );
  const isAuthenticated = useAppSelector(
    (state) => state.auth.isAuthenticated
  );
  const activeAccountId = useAppSelector(
    (state) => state.auth.activeAccountId
  );
  const user = useAppSelector((state) => state.auth.user);

  const theme = useAppSelector((state) => state.theme.mode);

  const isDark = theme === "dark";

  const primaryColor = ERP_COLOR_CODE.ERP_APP_COLOR;

  const menuTheme = getAppThemeColors(theme);

  const textColor = menuTheme.text;

  const secondaryText = menuTheme.secondaryText;

  const screenBackground = menuTheme.screen;

  const cardBackground = menuTheme.surface;

  const borderColor = menuTheme.border;


  /* -------------------------------------------------------
     STATES
  ------------------------------------------------------- */

  // false = Module-wise dashboard
  // true = Compact list view
  const [isHorizontal, setIsHorizontal] = useState(false);

  const [bookmarks, setBookmarks] = useState<Record<string, boolean>>({});

  const [taps, setTaps] = useState<Record<string, number>>({});

  const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);

  const [showStarsOnly, setShowStarsOnly] = useState(false);

  const [showSearch, setShowSearch] = useState(false);

  const [searchText, setSearchText] = useState("");

  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [toast, setToast] = useState({
    visible: false,
    message: "",
    backgroundColor: ERP_COLOR_CODE.ERP_APP_COLOR,
    textColor: "white",
  });


  /* -------------------------------------------------------
     AUTH MODAL STATES
  ------------------------------------------------------- */




  /* -------------------------------------------------------
     ANIMATION
  ------------------------------------------------------- */


  const menuCardAnimations = useRef<Record<string, Animated.Value>>({});
  const returningMenuItemId = useRef<string | null>(null);
  const menuLoadedAccountRef = useRef<string | null>(null);
  const menuRequestAccountRef = useRef<string | null>(null);

  const getMenuCardAnimation = useCallback((itemId: string | number) => {
    const key = String(itemId);
    if (!menuCardAnimations.current[key]) {
      menuCardAnimations.current[key] = new Animated.Value(1);
    }
    return menuCardAnimations.current[key];
  }, []);

  const animateMenuNavigation = (
    item: MenuItem,
    navigateToScreen: () => void,
  ) => {
    returningMenuItemId.current = String(item.id);
    Animated.timing(getMenuCardAnimation(item.id), {
      toValue: 0,
      duration: 160,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        navigateToScreen();
      }
    });
  };


  /* -------------------------------------------------------
     MENU DATA
  ------------------------------------------------------- */

  const allList: MenuItem[] = useMemo(() => {
    return (menu ?? []).filter(
      (item: MenuItem) => item?.isReport === type
    );
  }, [menu, type]);


  /* -------------------------------------------------------
     SEARCH DEBOUNCE
  ------------------------------------------------------- */

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchText.trim().toLowerCase());
    }, 300);

    return () => clearTimeout(timer);
  }, [searchText]);


  /* -------------------------------------------------------
     FILTER + SORT
  ------------------------------------------------------- */

  const filteredList = useMemo(() => {

    let result = allList;

    if (debouncedSearch) {
      result = result.filter((item) => {

        const name = String(item?.name ?? "").toLowerCase();

        const title = String(item?.title ?? "").toLowerCase();

        const module = String(
          item?.Module ?? item?.module ?? ""
        ).toLowerCase();

        return (
          name.includes(debouncedSearch) ||
          title.includes(debouncedSearch) ||
          module.includes(debouncedSearch)
        );
      });
    }

    if (showBookmarksOnly) {
      result = result.filter((item) => bookmarks[String(item.id)]);
    }

    if (showStarsOnly) {
      result = [...result].sort((a, b) => {
        return (
          (taps[String(b.id)] || 0) -
          (taps[String(a.id)] || 0)
        );
      });
    }

    return result;

  }, [
    allList,
    debouncedSearch,
    showBookmarksOnly,
    showStarsOnly,
    bookmarks,
    taps,
  ]);


  /* -------------------------------------------------------
     RESPONSIVE GRID
  ------------------------------------------------------- */

  const getColumnCount = () => {

    if (isTablet) {
      return isLandscape ? 5 : 3;
    }

    if (isLandscape) {
      return 4;
    }

    return 2;
  };

  const columnCount = getColumnCount();


  /* -------------------------------------------------------
     MODULE SECTIONS
  ------------------------------------------------------- */

  const sectionListData: MenuSection[] = useMemo(() => {

    const grouped: Record<string, MenuSection> = {};

    filteredList.forEach((item) => {

      const moduleName = String(
        item.Module || item.module || "Others"
      )
        .replace(/\s+/g, " ")
        .trim();

      if (!grouped[moduleName]) {
        grouped[moduleName] = {
          title: moduleName,
          moduleMaterialIcon: item.moduleMaterialIcon || "",
          data: [],
        };
      }

      grouped[moduleName].data.push(item);

    });

    return Object.values(grouped).map((section) => ({
      title: section.title,
      moduleMaterialIcon: section.moduleMaterialIcon,
      menuCount: section.data.length,
      data: Array.from(
        { length: Math.ceil(section.data.length / columnCount) },
        (_, rowIndex) =>
          section.data.slice(
            rowIndex * columnCount,
            (rowIndex + 1) * columnCount
          )
      ),
    }));

  }, [filteredList, columnCount]);


  /* -------------------------------------------------------
     INITIALS
  ------------------------------------------------------- */

  const getInitials = (name?: string) => {

    if (!name) return "";

    const words = name.trim().split(/\s+/);

    if (words.length === 1) {
      return words[0].slice(0, 2).toUpperCase();
    }

    return words
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  };


  /* -------------------------------------------------------
     TOAST
  ------------------------------------------------------- */

  const showToast = (
    message: string,
    backgroundColor = primaryColor,
    color = "white"
  ) => {

    setToast({
      visible: true,
      message,
      backgroundColor,
      textColor: color,
    });

  };

  const hideToast = () => {
    setToast((prev) => ({
      ...prev,
      visible: false,
    }));
  };


  /* -------------------------------------------------------
     BOOKMARKS
  ------------------------------------------------------- */

  const loadBookmarks = async () => {

    try {

      const db = await getDBConnection();

      await createBookmarksTable(db);

      const saved = await getBookmarks(db, user?.id);

      setBookmarks(saved || {});

    } catch (error) {



    }

  };

  const toggleBookmark = async (
    name: string,
    id: string | number
  ) => {

    const key = String(id);

    const updated = !bookmarks[key];

    // Immediate UI update
    setBookmarks((prev) => ({
      ...prev,
      [key]: updated,
    }));

    try {

      const db = await getDBConnection();

      await insertOrUpdateBookmark(
        db,
        id,
        user?.id,
        updated
      );

      showToast(
        updated
          ? `${name} - Bookmark added`
          : `${name} - Bookmark removed`,
        updated
          ? ERP_COLOR_CODE.ERP_green
          : ERP_COLOR_CODE.ERP_ERROR
      );

    } catch (error) {

      // Rollback UI if database update fails
      setBookmarks((prev) => ({
        ...prev,
        [key]: !updated,
      }));


      showToast(
        "Unable to update bookmark",
        ERP_COLOR_CODE.ERP_ERROR
      );

    }

  };


  /* -------------------------------------------------------
     FREQUENT MENUS
  ------------------------------------------------------- */

  const loadTapCounts = async () => {

    try {

      const db = await getDBConnection();

      await createTapCountTable(db);

      const saved = await getTopTappedMenus(db, user?.id);

      setTaps(saved || {});

    } catch (error) {


    }

  };


  useEffect(() => {

    if (user?.id) {
      loadBookmarks();
      loadTapCounts();
    }

  }, [user?.id]);


  /* -------------------------------------------------------
     LOAD MENU API
  ------------------------------------------------------- */

  const menuAccountKey = `${activeAccountId ?? ""}:${user?.id ?? ""}:${user?.company_code ?? ""}`;

  const loadMenu = useCallback((force = false) => {
    if (!isAuthenticated || !menuAccountKey) {
      return;
    }

    if (
      menuLoadedAccountRef.current === menuAccountKey &&
      !force
    ) {
      return;
    }

    if (menuRequestAccountRef.current === menuAccountKey) {
      return;
    }

    if (
      menuLoadedAccountRef.current &&
      menuLoadedAccountRef.current !== menuAccountKey
    ) {
      dispatch(setEmptyMenu([]));
    }

    menuRequestAccountRef.current = menuAccountKey;

    dispatch(getERPMenuThunk())
      .unwrap()
      .then(() => {
        menuLoadedAccountRef.current = menuAccountKey;
      })
      .catch((err: any) => {

      })
      .finally(() => {
        if (menuRequestAccountRef.current === menuAccountKey) {
          menuRequestAccountRef.current = null;
        }
      });
  }, [dispatch, isAuthenticated, menuAccountKey]);

  useFocusEffect(
    useCallback(() => {

      loadMenu();

      // Reset filters when screen gets focus
      setSearchText("");

      setDebouncedSearch("");

      setShowSearch(false);

      setIsHorizontal(false);

      setShowBookmarksOnly(false);

      setShowStarsOnly(false);

      const returningItemId = returningMenuItemId.current;
      if (returningItemId) {
        const returningItemAnimation =
          menuCardAnimations.current[returningItemId];
        if (returningItemAnimation) {
          returningItemAnimation.setValue(0);
          Animated.spring(returningItemAnimation, {
            toValue: 1,
            friction: 5,
            tension: 110,
            useNativeDriver: true,
          }).start();
        }
        returningMenuItemId.current = null;
      }

    }, [loadMenu])
  );


  /* -------------------------------------------------------
     CONFIG PARSER
  ------------------------------------------------------- */




  /* -------------------------------------------------------
     DATE FILTER
  ------------------------------------------------------- */

  const updateDateFilters = (dateType: string) => {

    const now = new Date();

    let firstDay: Date;

    const lastDay = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );

    switch (dateType) {

      case "Today":

        firstDay = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate()
        );

        break;

      case "Year":

        firstDay = new Date(
          now.getFullYear(),
          0,
          1
        );

        break;

      case "Month":
      default:

        firstDay = new Date(
          now.getFullYear(),
          now.getMonth(),
          1
        );

        break;

    }

    dispatch(
      updateSelectedFromDateState(
        formatDateForAPI(firstDay)
      )
    );

    dispatch(
      updateSelectedToDateState(
        formatDateForAPI(lastDay)
      )
    );

  };


  /* -------------------------------------------------------
     TRACK MENU TAP
  ------------------------------------------------------- */

  const trackMenuTap = async (item: MenuItem) => {

    try {

      const db = await getDBConnection();

      await increaseTapCount(
        db,
        item.id,
        user?.id
      );

      setTaps((prev) => ({
        ...prev,
        [String(item.id)]:
          (prev[String(item.id)] || 0) + 1,
      }));

    } catch (error) {


    }

  };


  /* -------------------------------------------------------
     OPEN MENU
  ------------------------------------------------------- */

  const handleMenuPress = async (item: MenuItem) => {

    try {

      const url = String(item?.url ?? "");

      // External URL / privacy policy
      if (url.includes(".")) {

        await trackMenuTap(item);

        animateMenuNavigation(item, () => {
          navigation.navigate("Privacy Policy", {
            item,
            isFromMenu: true
          });
        });

        return;

      }

      // dispatch(updateSelectedBranchIdsState(""));

      dispatch(updateSelectedFromDateState(""));

      dispatch(updateSelectedToDateState(""));

      const raw = await dispatch(
        getERPConfigDataThunk({
          page: item?.url,
        })
      ).unwrap();

      const parsedConfig = extractConfig(raw);

      const dateType =
        parsedConfig?.dateType || "Month";

      updateDateFilters(dateType);

      await trackMenuTap(item);

      animateMenuNavigation(item, () => {
        navigation.navigate("List", {
          item,
          parsedConfig,
        });
      });

    } catch (error) {


      showToast(
        "Unable to open menu",
        ERP_COLOR_CODE.ERP_ERROR
      );

    }

  };


  /* -------------------------------------------------------
     NEW ENTRY
  ------------------------------------------------------- */

  const handleNewEntry = async (item: MenuItem) => {

    try {

      const raw = await dispatch(
        getERPConfigDataThunk({
          page: item?.url,
        })
      ).unwrap();

      const parsedConfig = extractConfig(raw);

      if (!parsedConfig) {

        showToast(
          "Unable to load page configuration",
          ERP_COLOR_CODE.ERP_ERROR
        );

        return;

      }

      const isNewEntryEnabled =
        parsedConfig?.newentry === 1 ||
        parsedConfig?.newentry === "1";

      if (!isNewEntryEnabled) {

        showToast(
          "New entry page not configured",
          ERP_COLOR_CODE.ERP_ERROR
        );

        return;

      }


      animateMenuNavigation(item, () => {
        navigation.navigate("Page", {
          item,
          title: item?.name,
          isFromNew: true,
          url: item?.url,
          pageTitle: item?.name,
          isFromBusinessCard: false,
          isFromProfile: false,
        });
      });

    } catch (error) {


      showToast(
        "Unable to open new entry",
        ERP_COLOR_CODE.ERP_ERROR
      );

    }

  };


  /* -------------------------------------------------------
     CARD ICON
  ------------------------------------------------------- */

  const renderMenuIcon = (
    item: MenuItem,
    index: number
  ) => {


    const iconColor = isDark
      ? "#FFFFFF"
      : "#475569";

    if (
      item?.icon &&
      item.icon.includes("fa fa-")
    ) {

      return (
        <FontAwesome
          name={item.icon.replace("fa fa-", "")}
          size={20}
          color={iconColor}
        />
      );

    }

    if (item?.materialIcon) {

      if (item.materialIcon.includes("fa fa-")) {

        return (
          <FontAwesome
            name={item.materialIcon.replace("fa fa-", "")}
            size={20}
            color={iconColor}
          />
        );

      }

      return (
        <MaterialIcons
          name={item.materialIcon || "widgets"}
          size={22}
          color={iconColor}
        />
      );

    }

    return (
      <Text
        style={[
          styles.initials,
          { color: isDark ? "#FFFFFF" : "#39465B" },
        ]}
      >
        {getInitials(item?.name)}
      </Text>
    );

  };


  /* -------------------------------------------------------
     MENU CARD
  ------------------------------------------------------- */


  const renderMenuCard = (
    item: MenuItem,
    index: number
  ) => {
    const isBookmarked = !!bookmarks[String(item.id)];

    const isNewAvailable = !String(item?.url ?? "").includes(".");

    const accentColor = isDark
      ? DARK_ACCENT_COLORS[index % DARK_ACCENT_COLORS.length]
      : ACCENT_COLORS[index % ACCENT_COLORS.length];

    const isListMode = isHorizontal;
    const cardProgress = getMenuCardAnimation(item.id);
    const cardScale = cardProgress.interpolate({
      inputRange: [0, 1],
      outputRange: [0.92, 1],
    });
    const cardOpacity = cardProgress.interpolate({
      inputRange: [0, 1],
      outputRange: [0.45, 1],
    });

    return (
      <Animated.View
        key={String(item.id)}
        style={[
          styles.cardWrapper,
          isListMode && styles.listCardWrapper,
          {
            opacity: cardOpacity,
            transform: [{ scale: cardScale }],
          },
        ]}
      >
        <View
          style={[
            styles.menuCard,
            {
              backgroundColor: cardBackground,
              borderColor,
            },
            isListMode && styles.menuListCard,
            !isListMode && styles.gridMenuCard,
          ]}
        >
          {/* MAIN MENU CLICK */}
          <TouchableOpacity
            activeOpacity={0.78}
            onPress={() => handleMenuPress(item)}
            style={[
              styles.menuMainContent,
              isListMode && styles.menuListMainContent,
              !isListMode && styles.gridMenuMainContent,
            ]}
          >
            {/* ICON */}
            <View
              style={[
                styles.iconContainer,
                { backgroundColor: accentColor },
                isListMode && styles.listIconContainer,
                !isListMode && styles.gridIconContainer,
              ]}
            >
              {renderMenuIcon(item, index)}
            </View>

            {/* MENU CONTENT */}
            <View
              style={[
                styles.menuContent,
                isListMode && styles.listMenuContent,
              ]}
            >
              <TranslatedText
                text={item?.name ?? ""}
                numberOfLines={1}
                style={[
                  styles.menuTitle,
                  { color: textColor },
                  isListMode && styles.listMenuTitle,
                  !isListMode && styles.gridMenuTitle,
                ]}
              />

              {!!item?.title && (
                <TranslatedText
                  text={item.title}
                  numberOfLines={1}
                  style={[
                    styles.menuSubtitle,
                    { color: secondaryText },
                    isListMode && styles.listMenuSubtitle,
                    !isListMode && styles.gridMenuSubtitle,
                  ]}
                />
              )}
            </View>

            {isListMode && (
              <MaterialIcons
                name="chevron-right"
                size={22}
                color={secondaryText}
              />
            )}
          </TouchableOpacity>

          {/* BOOKMARK */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => toggleBookmark(item.name, item.id)}
            style={[
              styles.bookmarkButton,
              isListMode && styles.listBookmarkButton,
              !isListMode && styles.gridBookmarkButton,
              {
                backgroundColor: isDark ? "#29313D" : "#F2F5FA",
              },
            ]}
            hitSlop={{
              top: 10,
              bottom: 10,
              left: 10,
              right: 10,
            }}
          >
            <MaterialIcons
              name={isBookmarked ? "bookmark" : "bookmark-border"}
              size={21}
              color={isBookmarked ? "#E4A52E" : secondaryText}
            />
          </TouchableOpacity>

          {/* NEW ENTRY INSIDE CARD */}
          {isNewAvailable && (
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => handleNewEntry(item)}
              style={[
                styles.newEntryButton,
                isListMode && styles.listNewEntryButton,
                !isListMode && styles.gridNewEntryButton,
                {
                  backgroundColor: isDark ? "#26364B" : "#F0F5FF",
                  borderColor: isDark ? "#40536D" : "#DDE8FF",
                },
              ]}
            >
              <MaterialIcons
                name="add"
                size={17}
                color={primaryColor}
              />

              <Text
                numberOfLines={1}
                style={[
                  styles.newEntryText,
                  { color: primaryColor },
                  !isListMode && styles.gridNewEntryText,
                ]}
              >
                New Entry
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </Animated.View>
    );
  };



  /* -------------------------------------------------------
     GRID ROWS
  ------------------------------------------------------- */

  const renderSectionItems = ({
    item,
    index,
  }: {
    item: MenuItem[];
    index: number;
  }) => {

    return (
      <View style={styles.sectionGrid}>
        <View style={styles.gridRow}>
          {item.map((child, childIndex) => (
            <View
              key={String(child.id)}
              style={[
                styles.gridColumn,
                { width: `${100 / columnCount}%` },
              ]}
            >
              {renderMenuCard(
                child,
                index * columnCount + childIndex
              )}
            </View>
          ))}
          {item.length < columnCount &&
            Array.from({
              length: columnCount - item.length,
            }).map((_, emptyIndex) => (
              <View
                key={`empty-${emptyIndex}`}
                style={{ width: `${100 / columnCount}%` }}
              />
            ))}
        </View>
      </View>
    );

  };


  /* -------------------------------------------------------
     HEADER
  ------------------------------------------------------- */

  useLayoutEffect(() => {

    navigation.setOptions({

      headerStyle: {
        backgroundColor: isDark
          ? "#101318"
          : ERP_COLOR_CODE.ERP_APP_COLOR,
      },

      headerBackTitle: "",
      headerTintColor: "#FFFFFF",

      headerTitle: () => (

        showSearch ? (

          <View
            style={{
              width: isLandscape
                ? Dimensions.get("screen").width - 160
                : Dimensions.get("screen").width - 60,
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <TextInput
              value={searchText}
              onChangeText={setSearchText}
              placeholder={searchPlaceholder}
              autoFocus={true}
              style={{
                flex: 1,
                backgroundColor: "#f0f0f0",
                borderRadius: 8,
                paddingHorizontal: 12,
                height: 36,
              }}
            />
            <TouchableOpacity
              style={{ marginLeft: 12 }}
              onPress={() => {
                setShowSearch(false);
                setSearchText("");
              }}
            >
              <MaterialIcons name="clear" size={24} color="white" />
            </TouchableOpacity>
          </View>
        ) : (
          <TranslatedText
            text={headerText}
            numberOfLines={1}
            style={{ color: "white", fontSize: 18, fontWeight: "600" }}
          />

        )

      ),

      headerLeft: () => (

        <ERPIcon
          extSize={24}
          isMenu
          name="menu"
          onPress={() => navigation.openDrawer()}
          theme={theme}
        />

      ),

      headerRight: () => (

        <View style={styles.headerActions}>

          {!showSearch && (

            <>

              <ERPIcon
                name="search"
                theme={theme}
                onPress={() => setShowSearch(true)}
              />




              <ERPIcon
                name={
                  isHorizontal
                    ? "dashboard"
                    : "list"
                }
                onPress={() =>
                  setIsHorizontal((prev) => !prev)
                }
                theme={theme}
              />

              {/* <ERPIcon
                name={
                  hideTab
                    ? "fullscreen-exit"
                    : "fullscreen"
                }
                theme={theme}
                onPress={() =>
                  setHideTab?.(!hideTab)
                }
              /> */}

            </>

          )}

        </View>

      ),

    });

  }, [
    navigation,
    loadMenu,
    theme,
    isDark,
    showSearch,
    searchText,
    showBookmarksOnly,
    showStarsOnly,
    isHorizontal,
    hideTab,
    isMenuLoading,
    headerText,
    searchPlaceholder,
  ]);


  /* -------------------------------------------------------
     EMPTY FILTER STATE
  ------------------------------------------------------- */

  if (isMenuLoading) {

    return (
      <FullViewLoader
        isShowTop={!isDark}
      />
    );

  }

  if (error) {

    return (
      <ErrorMessage
        message={error}
        isShowTop={false}
      />
    );

  }


  /* -------------------------------------------------------
     MAIN UI
  ------------------------------------------------------- */

  return (

    <View
      style={[
        styles.container,
        {
          backgroundColor: screenBackground,
        },
      ]}
    >

      {/* TOP ACCENT */}

      <View
        style={[
          styles.topAccent,
          // { backgroundColor: primaryColor },
        ]}
      />


      {/* DASHBOARD SUMMARY */}

      <View style={styles.dashboardHeader}>

        <View style={styles.dashboardTitleRow}>

          <View>

            <Text
              style={[
                styles.dashboardHeading,
                { color: textColor },
              ]}
            >
              {t("Quick Access") || "Quick Access"}
            </Text>

            <Text
              style={[
                styles.dashboardSubheading,
                { color: secondaryText },
              ]}
            >
              Access your ERP modules quickly
            </Text>

          </View>

          <View
            style={[
              styles.totalCountBadge,


            ]}
          >

            <ERPIcon
              isLoading={isMenuLoading}
              name="refresh"
              theme={theme}
              onPress={() => {
                setSearchText("");
                setDebouncedSearch("");
                setShowSearch(false);
                setIsHorizontal(false);
                setShowBookmarksOnly(false);
                setShowStarsOnly(false);
                if (!isMenuLoading) {
                  menuRequestAccountRef.current = null;
                }
                loadMenu(true);
              }}
              color={isDark ? "#FFFFFF" : primaryColor}
            />

          </View>

        </View>


        {/* FILTER SUMMARY */}

        <View style={styles.summaryRow}>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {

              setShowBookmarksOnly(false);

              setShowStarsOnly(false);

            }}
            style={[
              styles.summaryCard,
              {
                backgroundColor: cardBackground,
                borderColor,
              },
            ]}
          >

            <View
              style={[
                styles.summaryIcon,
                {
                  backgroundColor: isDark
                    ? DARK_ACCENT_COLORS[0]
                    : ACCENT_COLORS[0],
                },
              ]}
            >

              <MaterialIcons
                name="apps"
                size={19}
                color="#5378D1"
              />

            </View>

            <View style={styles.summaryContent}>

              <Text
                style={[
                  styles.summaryNumber,
                  { color: textColor },
                ]}
              >
                {allList.length}
              </Text>

              <Text
                style={[
                  styles.summaryLabel,
                  { color: secondaryText },
                ]}
              >
                All Menus
              </Text>

            </View>

          </TouchableOpacity>


          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {

              setShowBookmarksOnly(true);

              setShowStarsOnly(false);

            }}
            style={[
              styles.summaryCard,
              {
                backgroundColor: cardBackground,
                borderColor,
              },
            ]}
          >

            <View
              style={[
                styles.summaryIcon,
                {
                  backgroundColor: isDark
                    ? DARK_ACCENT_COLORS[2]
                    : ACCENT_COLORS[2],
                },
              ]}
            >

              <MaterialIcons
                name="bookmark"
                size={19}
                color="#D79A32"
              />

            </View>

            <View style={styles.summaryContent}>

              <Text
                style={[
                  styles.summaryNumber,
                  { color: textColor },
                ]}
              >
                {Object.values(bookmarks).filter(Boolean).length}
              </Text>

              <Text
                style={[
                  styles.summaryLabel,
                  { color: secondaryText },
                ]}
              >
                Bookmarks
              </Text>

            </View>

          </TouchableOpacity>


          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {

              setShowStarsOnly(true);

              setShowBookmarksOnly(false);

            }}
            style={[
              styles.summaryCard,
              {
                backgroundColor: cardBackground,
                borderColor,
              },
            ]}
          >

            <View
              style={[
                styles.summaryIcon,
                {
                  backgroundColor: isDark
                    ? DARK_ACCENT_COLORS[11]
                    : ACCENT_COLORS[11],
                },
              ]}
            >

              <MaterialIcons
                name="trending-up"
                size={19}
                color="#269B78"
              />

            </View>

            <View style={styles.summaryContent}>

              <Text
                style={[
                  styles.summaryNumber,
                  { color: textColor },
                ]}
              >
                {
                  Object.values(taps).filter(
                    (count) => count > 0
                  ).length
                }
              </Text>

              <Text
                style={[
                  styles.summaryLabel,
                  { color: secondaryText },
                ]}
              >
                Frequent
              </Text>

            </View>

          </TouchableOpacity>

        </View>

      </View>


      {/* ACTIVE FILTER */}

      {(showBookmarksOnly || showStarsOnly || searchText) && (

        <View style={styles.activeFilterRow}>

          <Text
            style={[
              styles.activeFilterText,
              { color: secondaryText },
            ]}
          >
            {showBookmarksOnly
              ? "Bookmarked Menus"
              : showStarsOnly
                ? "Frequently Used"
                : `Search results`}
          </Text>

          <TouchableOpacity
            onPress={() => {

              setShowBookmarksOnly(false);

              setShowStarsOnly(false);

              setSearchText("");

              setDebouncedSearch("");

            }}
            style={styles.clearFilterButton}
          >

            <Text
              style={[
                styles.clearFilterText,
                { color: primaryColor },
              ]}
            >
              Clear
            </Text>

            <MaterialIcons
              name="close"
              size={15}
              color={primaryColor}
            />

          </TouchableOpacity>

        </View>

      )}


      {/* MENU CONTENT */}

      {filteredList.length === 0 ? (

        <View style={styles.emptyContainer}>

          <View

          >

            {/* <MaterialIcons
              name={
                showBookmarksOnly
                  ? "bookmark-border"
                  : "search-off"
              }
              size={42}
              color={primaryColor}
            /> */}

            <FastImage
              source={ERP_GIF.NO_DATA}
              style={[
                {
                  width: width * 0.3,
                  height: width * 0.2,
                },
              ]}
              resizeMode="contain"
            />
          </View>

          <Text
            style={[
              styles.emptyTitle,
              { color: textColor },
            ]}
          >
            {showBookmarksOnly
              ? "No Bookmarks Found"
              : "No Menus Found"}
          </Text>

          <Text
            style={[
              styles.emptySubtitle,
              { color: secondaryText },
            ]}
          >
            {showBookmarksOnly
              ? "Bookmark your favorite menus to access them here."
              : "Try another search or check your menu list."}
          </Text>

          <TouchableOpacity
            onPress={() => {

              setShowBookmarksOnly(false);

              setShowStarsOnly(false);

              setSearchText("");

            }}
            style={[
              styles.resetButton,
              { backgroundColor: primaryColor },
            ]}
          >

            <Text style={styles.resetButtonText}>
              View All Menus
            </Text>

          </TouchableOpacity>

        </View>

      ) : (

        isHorizontal ? (

          /* COMPACT LIST VIEW */

          <FlatList
            key="menu-list"
            data={filteredList}
            keyExtractor={(item) =>
              String(item.id)
            }
            renderItem={({ item, index }) =>
              renderMenuCard(item, index)
            }
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            initialNumToRender={15}
            maxToRenderPerBatch={15}
            windowSize={10}
          />

        ) : (

          /* MODULE-WISE GRID VIEW */
          <View style={{ flex: 1 }}>
            <SectionList
              key={`menu-grid-${columnCount}`}
              sections={sectionListData}
              keyExtractor={(row, index) =>
                String(row[0]?.id ?? index)
              }
              renderSectionHeader={({ section }) => (

                <View
                  style={[
                    styles.sectionHeader,
                    {
                      backgroundColor: cardBackground,
                      borderColor,
                    },
                  ]}
                >

                  <View style={styles.sectionHeaderLeft}>

                    <View
                      style={[
                        styles.sectionIconContainer,
                        {
                          backgroundColor: isDark
                            ? "#29374A"
                            : "#EAF0FF",
                        },
                      ]}
                    >

                      <MaterialIcons
                        name={
                          section.moduleMaterialIcon ||
                          "widgets"
                        }
                        size={19}
                        color={primaryColor}
                      />

                    </View>

                    <View style={styles.sectionTitleContainer}>

                      <Text
                        style={[
                          styles.sectionTitle,
                          { color: textColor },
                        ]}
                        numberOfLines={1}
                      >
                        {section.title}
                      </Text>

                      <Text
                        style={[
                          styles.sectionSubtitle,
                          { color: secondaryText },
                        ]}
                      >
                        {section.menuCount} Menus
                      </Text>

                    </View>

                  </View>


                  <View
                    style={[
                      styles.sectionCount,
                      {
                        backgroundColor: isDark
                          ? "#303C4F"
                          : "#EEF2FA",
                      },
                    ]}
                  >

                    <Text
                      style={[
                        styles.sectionCountText,
                        { color: primaryColor },
                      ]}
                    >
                      {section.menuCount}
                    </Text>

                  </View>

                </View>

              )}
              renderItem={renderSectionItems}
              contentContainerStyle={styles.sectionListContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              stickySectionHeadersEnabled={false}
              initialNumToRender={10}
            />


          </View>


        )

      )}
      <View style={{ height: 68 }}>

      </View>

      {/* ABHA AUTH MODAL */}

      {/* {showLoginSheet && (

        <AuthModal
          selectedLoginType={selectedLoginType}
          setSelectedLoginType={setSelectedLoginType}
          showLoginSheet={showLoginSheet}
          setShowLoginSheet={setShowLoginSheet}
          confirmation={confirmation}
          setConfirmation={setConfirmation}
          selected={selected}
          bottomSheetType={bottomSheetType}
          setBottomSheetType={setBottomSheetType}
          setShowInfoModal={setShowInfoModal}
          setSelected={setSelected}
          closeSheet={closeSheet}
          sheetTranslateY={sheetTranslateY}
        />

      )} */}


      {/* TOAST */}

      <Toast
        visible={toast.visible}
        message={toast.message}
        textColor={toast.textColor}
        onHide={hideToast}
        tbackgroundColor={toast.backgroundColor}
      />

    </View>

  );

};


/* -------------------------------------------------------
   STYLES
------------------------------------------------------- */

const styles = StyleSheet.create({

  container: {
    flex: 1,
  },

  topAccent: {
    height: 4,
    width: "100%",
  },


  /* HEADER */

  headerTitleContainer: {
    flex: 1,
    justifyContent: "center",
  },

  headerTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
  },

  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 2,
  },

  headerSearchContainer: {
    flex: 1,
    height: 39,
    backgroundColor: "#FFFFFF",
    borderRadius: 9,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    width: Dimensions.get("window").width - 120,
  },

  headerSearchInput: {
    flex: 1,
    height: 39,
    color: "#202938",
    fontSize: 14,
    paddingVertical: 0,
  },

  headerClearButton: {
    padding: 5,
  },

  headerCloseSearch: {
    paddingHorizontal: 5,
    justifyContent: "center",
  },


  /* DASHBOARD HEADER */

  dashboardHeader: {
    paddingHorizontal: 14,
    paddingTop: 15,
    paddingBottom: 12,
  },

  dashboardTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
  },

  dashboardHeading: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 0.2,
  },

  dashboardSubheading: {
    fontSize: 11,
    marginTop: 4,
  },

  totalCountBadge: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 2,
    borderRadius: 2,
  },

  totalCountText: {
    fontSize: 13,
    fontWeight: "800",
    marginLeft: 5,
  },


  /* SUMMARY CARDS */

  summaryRow: {
    flexDirection: "row",
    marginHorizontal: -4,
  },

  summaryCard: {
    flex: 1,
    marginHorizontal: 4,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
  },

  summaryIcon: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },

  summaryContent: {
    flex: 1,
    marginLeft: 7,
  },

  summaryNumber: {
    fontSize: 16,
    fontWeight: "800",
  },

  summaryLabel: {
    fontSize: 9,
    marginTop: 3,
    fontWeight: "600",
  },


  /* ACTIVE FILTER */

  activeFilterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 9,
  },

  activeFilterText: {
    fontSize: 12,
    fontWeight: "700",
  },

  clearFilterButton: {
    flexDirection: "row",
    alignItems: "center",
  },

  clearFilterText: {
    fontSize: 12,
    fontWeight: "700",
    marginRight: 3,
  },


  /* SECTION HEADER */

  sectionHeader: {
    marginHorizontal: 12,
    marginTop: 10,
    marginBottom: 8,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 9,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  sectionHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  sectionIconContainer: {
    width: 37,
    height: 37,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },

  sectionTitleContainer: {
    flex: 1,
    marginLeft: 10,
  },

  sectionTitle: {
    fontSize: 13,
    fontWeight: "800",
  },

  sectionSubtitle: {
    fontSize: 10,
    marginTop: 3,
  },

  sectionCount: {
    minWidth: 28,
    height: 27,
    paddingHorizontal: 7,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },

  sectionCountText: {
    fontSize: 12,
    fontWeight: "800",
  },


  /* GRID */

  sectionGrid: {
    paddingHorizontal: 8,
  },

  gridRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },

  gridColumn: {
    paddingHorizontal: 4,
  },


  /* CARD */

  cardWrapper: {
    marginBottom: 8,
  },

  menuCard: {
    minHeight: 122,
    paddingHorizontal: 10,
    paddingTop: 12,
    paddingBottom: 10,
    borderRadius: 2,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    position: "relative",

  },

  iconContainer: {
    width: 43,
    height: 43,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 9,
  },

  initials: {
    fontSize: 16,
    fontWeight: "800",
  },

  menuContent: {
    width: "100%",
    alignItems: "center",
    paddingHorizontal: 3,
  },

  menuTitle: {
    fontSize: 11,
    fontWeight: "700",
    textAlign: "center",
    lineHeight: 16,
  },

  menuSubtitle: {
    fontSize: 9,
    textAlign: "center",
    marginTop: 4,
    lineHeight: 13,
  },

  bookmarkButton: {
    position: "absolute",
    right: 6,
    top: 5,
    zIndex: 2,
    padding: 3,
  },


  /* NEW ENTRY */

  newEntryButton: {
    height: 29,
    borderRadius: 8,
    borderWidth: 1,
    alignSelf: "stretch",
    marginHorizontal: 2,
    marginTop: 5,
    marginBottom: 2,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },

  newEntryText: {
    fontSize: 10,
    fontWeight: "700",
    marginLeft: 5,
  },


  /* LIST VIEW */

  listContent: {
    paddingHorizontal: 12,
    paddingTop: 7,
    paddingBottom: 30,
  },

  listCardWrapper: {
    marginBottom: 9,
  },

  menuListCard: {
    minHeight: 84,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 14,
    
  },

  listIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    marginBottom: 0,
    marginRight: 10,
    flexShrink: 0,
  },

  listMenuContent: {
    flex: 1,
    alignItems: "flex-start",
    paddingRight: 4,
  },

  listMenuTitle: {
    fontSize: 13,
    lineHeight: 18,
    textAlign: "left",
  },

  listMenuSubtitle: {
    fontSize: 10,
    lineHeight: 14,
    marginTop: 3,
    textAlign: "left",
  },

  listBookmarkButton: {
    position: "relative",
    right: 0,
    top: 0,
    width: 32,
    height: 32,
    borderRadius: 10,
    padding: 0,
    marginHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  listNewEntryButton: {
    alignSelf: "center",
    marginHorizontal: 4,
    marginTop: 0,
    marginBottom: 0,
    paddingHorizontal: 9,
    height: 34,
    borderRadius: 10,
    flexShrink: 0,
  },


  /* SECTION LIST */

  sectionListContent: {
    paddingBottom: 25,
  },


  /* EMPTY STATE */

  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 35,
  },

  emptyIconContainer: {
    width: 86,
    height: 86,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 18,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: "800",
  },

  emptySubtitle: {
    fontSize: 12,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 19,
  },

  resetButton: {
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 9,
    marginTop: 20,
  },

  resetButtonText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#FFFFFF",
  },

  menuCard: {
    minHeight: 145,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    position: "relative",
  },

  menuMainContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 5,
    paddingBottom: 8,
  },

  menuListMainContent: {
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
  },

  gridMenuCard: {
    minHeight: 80,
    paddingHorizontal: 12,
    paddingTop: 14,
    paddingBottom: 12,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: "space-between",

  },

  gridMenuMainContent: {
    justifyContent: "center",
    paddingTop: 5,
    paddingBottom: 8,
  },

  gridIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 15,
    marginBottom: 11,
  },

  gridMenuTitle: {
    fontSize: 12,
    lineHeight: 17,
    paddingHorizontal: 4,
  },

  gridMenuSubtitle: {
    fontSize: 10,
    lineHeight: 14,
    marginTop: 5,
  },

  gridBookmarkButton: {
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: 10,
    padding: 0,
    alignItems: "center",
    justifyContent: "center",
  },

  gridNewEntryButton: {
    height: 34,
    borderRadius: 10,
    marginTop: 8,
    marginBottom: 0,
  },

  gridNewEntryText: {
    fontSize: 11,
  },


});

export default MenuTab;
