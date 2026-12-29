import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";

import { styles } from "./home_style";
import { useAppDispatch, useAppSelector } from "../../../../store/hooks";
import FullViewLoader from "../../../../components/loader/FullViewLoader";
import NoData from "../../../../components/no_data/NoData";
import ERPIcon from "../../../../components/icon/ERPIcon";
import {
  getERPAppConfigMenuThunk,
  getERPDashboardThunk,
  getERPListDataThunk,
} from "../../../../store/slices/auth/thunk";
import { loadDashboardFiltersThunk } from "../../../../store/slices/auth/dashboardFiltersThunk";
import ErrorMessage from "../../../../components/error/Error";
import { ERP_COLOR_CODE } from "../../../../utils/constants";
import MaterialIcons from "@react-native-vector-icons/material-icons";
import Footer from "./Footer";
import PieChartSection from "./chartData";

import {
  formatDateForAPI,
  getDashboardAI,
  parseCustomDate,
} from "../../../../utils/helpers";
import DateTimePicker from "@react-native-community/datetimepicker";

import CustomPicker from "../../page/components/CustomPicker";
import {
  setActiveDashboardBranch,
  setActiveDashboardBranchId,
  setActiveDashboardFromDate,
  setActiveDashboardToDate,
  setActiveDashboardType,
  setActiveDashboardTypeId,
  setDashboardLoading,
  updateAppMenuList,
  updateSelectedBranchesState,
  updateSelectedBranchIdsState,
} from "../../../../store/slices/auth/authSlice";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  Dimensions,
  Animated,
  TextInput,
  Alert,
  Modal,
  Platform,
  useWindowDimensions,
  ScrollView,
  Image,
} from "react-native";
import TranslatedText from "./TranslatedText";
import GreetingBottomSheet from "./GreetingBottomSheet";
import CustomAlert from "../../../../components/alert/CustomAlert";
import FontAwesome from "@react-native-vector-icons/fontawesome";
import { getLastPunchInThunk } from "../../../../store/slices/attendance/thunk";
import {
  buildPunchInListCacheKey,
  setPunchInListCache,
  setPunchInListLoadingKey,
} from "../../../../store/slices/attendance/attendanceSlice";
import { batch, shallowEqual } from "react-redux";
import DeviceInfo from "react-native-device-info";
import { ERP_GIF, ERP_ICON } from "../../../../assets";
import BirthdayList from "./BirthdayList";
import LeaveBalanceSection from "./LeaveBalanceSection";
import {
  ACCENT_COLORS_HOME,
  DARK_ACCENT_COLORS,
} from "../../../../constants/appTheme";
const EMPTY_DASHBOARD_FILTERS: any[] = [];

const hasHtmlContent = (str: string) => {
  if (!str || typeof str !== "string") return false;
  return /<([a-z]+)([^>]*?)>/i.test(str);
};

const hasMarqueeContent = (str: string) => {
  if (!str || typeof str !== "string") return false;

  return (
    /<marquee\b[^>]*>[\s\S]*?<\/marquee>/i.test(str) ||
    /happy\s*birthday/i.test(str) ||
    /work\s*anniversary/i.test(str)
  );
};

const HomeScreen = ({ setHideTab, hideTab }: any) => {
  const { height, width } = useWindowDimensions();
  const isLandscape = width > height;
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const TOTAL_TIME = 3 * 60;

  const [remainingTime, setRemainingTime] = useState(TOTAL_TIME);
  const [controlsLoader, setControlsLoader] = useState<any>(false);
  const [alertVisible, setAlertVisible] = useState(true);
  const { reLoading } = useAppSelector((state) => state.reloadApp);

  const [aiMessage, setAiMessage] = useState("");
  const [visibleAI, setVisibleAI] = useState(false);
  const [showFull, setShowFull] = useState(true);
  const [attendance, setAttendance] = useState<any>(null);
  const [workingTime, setWorkingTime] = useState("00:00:00");
  const scrollY = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateX = useRef(new Animated.Value(width)).current;
  const [listData, setListData] = useState<any[]>([]);
  const [listLeaveBalData, setListLeaveBalData] = useState<any[]>([]);
  const [listShiftData, setListShiftData] = useState<any>();
  const dashboardFiltersAppliedUserRef = useRef<string | null>(null);
  const skipNextDashboardFetchRef = useRef(false);

  const auth = useAppSelector(
    (state) => ({
      dashboard: state.auth.dashboard,
      isDashboardLoading: state.auth.isDashboardLoading,
      isAuthenticated: state.auth.isAuthenticated,
      error: state.auth.error,
      user: state.auth.user,
      attendanceDone: state.auth.attendanceDone,
      dashboardBranch: state.auth.dashboardBranch,
      dashboardType: state.auth.dashboardType,
      dashboardFromDate: state.auth.dashboardFromDate,
      dashboardToDate: state.auth.dashboardToDate,
      dashboardBranchId: state.auth.dashboardBranchId,
      dashboardTypeId: state.auth.dashboardTypeId,
      appBottomMenuList: state.auth.appBottomMenuList,
      appDrawerMenuList: state.auth.appDrawerMenuList,
      dashboardControls: state.auth.dashboardControls,
      dashboardBranches: state.auth.dashboardBranches,
      dashboardTypes: state.auth.dashboardTypes,
      dashboardFiltersUserId: state.auth.dashboardFiltersUserId,
    }),
    shallowEqual
  );
  const {
    dashboard,
    isDashboardLoading,
    isAuthenticated,
    error,
    user,
    attendanceDone,
    appBottomMenuList,
    appDrawerMenuList,
    dashboardBranch,
    dashboardBranchId
  } = auth;

  const controls =
    auth.dashboardFiltersUserId === user?.id
      ? auth.dashboardControls
      : EMPTY_DASHBOARD_FILTERS;
  const dashboardBranches =
    auth.dashboardFiltersUserId === user?.id
      ? auth.dashboardBranches
      : EMPTY_DASHBOARD_FILTERS;
  const dashboardTypes =
    auth.dashboardFiltersUserId === user?.id
      ? auth.dashboardTypes
      : EMPTY_DASHBOARD_FILTERS;

      console.log(" auth. dashboardBranch +++++ + + + ",  dashboardBranch)
  const runAI = async () => {
    try {
      const message = await getDashboardAI(dashboard);

      if (!message) return;
      setAiMessage(message);
      setVisibleAI(true);
    } catch (e) {
      if (e?.message?.includes("Quota")) {
        setTimeout(() => {
          runAI();
        }, 60000);
      }
    }
  };

  const aiCalled = useRef(false);

  const [loadingPageId, setLoadingPageId] = useState<any>(null);
  const [isRefresh, setIsRefresh] = useState<boolean>(false);
  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");

  const [showDatePicker, setShowDatePicker] = useState<null | {
    type: "from" | "to";
    show: boolean;
  }>(null);
  const [chartType, setChartType] = useState("");

  const theme = useAppSelector((state) => state?.theme.mode);
  const [actionLoader, setActionLoader] = useState(false);
  const [isHorizontal, setIsHorizontal] = useState(false);
  const [isFilterVisible, setIsFilterVisible] = useState(true);

  const [showSearch, setShowSearch] = useState(false);
  const [searchText, setSearchText] = useState("");
  const filteredDashboard = useMemo(() => {
    const text = searchText.toLowerCase();

    return dashboard.filter(
      (item) =>
        (item?.name || "").toLowerCase().includes(text) ||
        (item?.title || "").toLowerCase().includes(text) ||
        (item?.data || "").toLowerCase().includes(text),
    );
  }, [searchText, dashboard]);
  const isIpad = useMemo(
    () =>
      (Platform.OS === "ios" && Platform.isPad) ||
      DeviceInfo.isTablet() ||
      Platform.isTV,
    []
  );

  const { marqueeItems, htmlItems, textItems, emptyItems } = useMemo(
    () => ({
      marqueeItems: filteredDashboard.filter((item) =>
        hasMarqueeContent(item.data),
      ),
      htmlItems: filteredDashboard.filter(
        (item) =>
          hasHtmlContent(item.data) &&
          !hasMarqueeContent(item.data),
      ),
      textItems: filteredDashboard.filter(
        (item) =>
          item.data &&
          !hasHtmlContent(item.data),
      ),
      emptyItems: filteredDashboard.filter((item) => item?.data === ""),
    }),
    [filteredDashboard]
  );

  const formatTime = time => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  // useEffect(() => {
  //   if (!dashboard || aiCalled.current) return;
  //   const timer = setTimeout(() => {
  //     runAI();
  //     aiCalled.current = true;
  //   }, 19000);

  //   return () => clearTimeout(timer);
  // }, [dashboard]);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: showFull ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [showFull]);

  useFocusEffect(
    useCallback(() => {
      setIsFilterVisible(true);
      setShowFull(true);
      setIsHorizontal(false);
      return () => { };
    }, [isAuthenticated, navigation, isLandscape]),
  );

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(translateX, {
        toValue: -350,
        duration: 10000,
        useNativeDriver: true,
      }),
    );

    animation.start();

    return () => animation.stop();
  }, []);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerStyle: {
        backgroundColor:
          theme === "dark" ? "#101318" : ERP_COLOR_CODE.ERP_APP_COLOR,
      },

      headerBackTitle: "",
      headerTintColor: "#fff",
      headerTitle: () => {
        return (<>
          {
            Platform.isTV ? <>
              <Text style={{ color: ERP_COLOR_CODE.ERP_WHITE, fontSize: 16, fontWeight: '600' }}>
                {user?.companyName || ''}
              </Text>
            </> : <>
              {
                showSearch ? (
                  <View
                    style={{
                      width: isLandscape ? width - 170 : width - 70,
                      flexDirection: "row",
                      alignItems: "center",
                    }}
                  >
                    <TextInput
                      value={searchText}
                      onChangeText={setSearchText}
                      autoFocus={true}
                      placeholder={t("text83")}
                      style={{
                        flex: 1,
                        backgroundColor: "#f0f0f0",
                        borderRadius: 8,
                        paddingHorizontal: 12,
                        height: 36,
                      }}
                    />
                    <TouchableOpacity
                      onPress={() => {
                        setShowSearch(false);
                        setSearchText("");
                      }}
                    >
                      <MaterialIcons
                        name="clear"
                        size={24}
                        color={ERP_COLOR_CODE.ERP_WHITE}
                        style={{ marginLeft: 8 }}
                      />
                    </TouchableOpacity>
                  </View>
                ) : (
                  <>
                    <Text
                      numberOfLines={1}
                      style={{
                        color: "#fff",
                        fontSize: 18,
                        fontWeight: "600",
                      }}
                    >
                      {t("text84")}
                    </Text>
                  </>
                )
              }
            </>
          }
        </>)
      }
      ,
      headerRight: () => {
        return (
          <>
            {
              Platform.isTV ? <>
                <>
                  <Text style={{ color: '#fff', fontSize: 12 }}>
                    Next refresh in {formatTime(remainingTime)}
                  </Text>

                  <ERPIcon
                    theme={theme}
                    name="refresh"
                    onPress={() => {
                      setControlsLoader(true);
                      refreshData(false);
                      const timer = setTimeout(() => {
                        setActionLoader(false);
                        setControlsLoader(false);
                        dispatch(setDashboardLoading(false));
                        dispatch(updateSelectedBranchIdsState(""));
                        dispatch(updateSelectedBranchesState([]));
                      }, 3000);
                      return () => clearTimeout(timer);

                    }}
                    isLoading={actionLoader}
                  />
                  <ERPIcon
                    theme={theme}
                    name={!isHorizontal ? 'list' : 'apps'}
                    onPress={() => setIsHorizontal(prev => !prev)}
                  />
                </>

              </> : <>
                {
                  !showSearch && (
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                      {/* ✅ ANIMATED ICONS */}
                      <Animated.View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          opacity: fadeAnim,
                          transform: [
                            {
                              translateY: fadeAnim.interpolate({
                                inputRange: [0, 1],
                                outputRange: [-10, 0],
                              }),
                            },
                            {
                              scale: fadeAnim.interpolate({
                                inputRange: [0, 1],
                                outputRange: [0.8, 1],
                              }),
                            },
                          ],
                        }}
                      >
                        {showFull && (
                          <>
                            <ERPIcon
                              theme={theme}
                              name={!isHorizontal ? "list" : "apps"}
                              onPress={() => setIsHorizontal((prev) => !prev)}
                            />
                            {/* {controls.length > 0 && (
                              <ERPIcon
                                theme={theme}
                                name={isFilterVisible ? "close" : "filter-alt"}
                                onPress={() => setIsFilterVisible((prev) => !prev)}
                              />
                            )} */}

                            {/* <ERPIcon
                              theme={theme}
                              name={!hideTab ? "fullscreen" : "fullscreen-exit"}
                              onPress={() => {
                                setHideTab(!hideTab);
                              }}
                            /> */}
                          </>
                        )}
                      </Animated.View>
                      <ERPIcon
                        theme={theme}
                        name="refresh"
                        onPress={async () => {
                          refreshData();
                          setChartType("")
                          dispatch(updateSelectedBranchIdsState(""));
                          dispatch(updateSelectedBranchesState([]));

                        }}
                        isLoading={isDashboardLoading}
                      />

                      {dashboard.length > 5 && (
                        <ERPIcon theme={theme} name="search" onPress={() => setShowSearch(true)} />
                      )}

                      {attendanceDone && user?.id == (
                        user?.company_code?.toLowerCase()?.includes("hcspl2024") ? "157" :
                          user?.company_code?.toLowerCase()?.includes("gayatrirubtech") ? '1' : user?.company_code?.toLowerCase()?.includes("oeuvre01") ? "16" : "113") && (
                          <ERPIcon
                            theme={theme}
                            color={"green"}
                            name={"location-on"}
                            onPress={() => {
                              navigation.navigate("LocationTrack");
                            }}
                          />
                        )}

                      {/* <ERPIcon
                        theme={theme}
                        name={!showFull ? "more-vert" : "close"}
                        onPress={() => {
                          // setIsFilterVisible(false);
                          setShowFull(!showFull);
                        }}
                      /> */}
                    </View>
                  )
                }
              </>
            }
          </>
        )
      },

      headerLeft: () => (
        <TouchableOpacity
          onPress={() => navigation?.openDrawer()}
          style={{
            height: 46,
            width: 46,
            justifyContent: "center",
            alignContent: "center",
            alignItems: "center",
          }}
        >
          <ERPIcon
            extSize={24}
            isMenu={true}
            theme={theme}
            name="menu"
            onPress={() => navigation?.openDrawer()}
          />
        </TouchableOpacity>
      ),
    });
  }, [
    showFull,
    actionLoader,
    attendanceDone,
    navigation,
    isHorizontal,
    isRefresh,
    showSearch,
    dashboard,
    searchText,
    filteredDashboard,
    isFilterVisible,
    hideTab,
    isLandscape,
    controls,
    isDashboardLoading,
    remainingTime
  ]);


  useEffect(() => {
    if (!Platform.isTV) {
      return;
    }
    if (!isAuthenticated) return;

    const fetchDashboard = async () => {

      dispatch(setDashboardLoading(true));
      await dispatch(getERPDashboardThunk({ branch: dashboardBranch || "", type: auth?.dashboardType.trim() || "", fd: auth?.dashboardFromDate.trim() || "", td: auth?.dashboardToDate.trim() || "" }));
      setRemainingTime(TOTAL_TIME); // reset timer on fetch
      setTimeout(() => {
        dispatch(setDashboardLoading(false));
      }, 1000)
    };

    // initial call
    fetchDashboard();

    // API call every 3 min
    const apiInterval = setInterval(fetchDashboard, 3 * 60 * 1000);

    // countdown every second
    const countdownInterval = setInterval(() => {
      setRemainingTime(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => {
      clearInterval(apiInterval);
      clearInterval(countdownInterval);
    };
  }, [isAuthenticated, dispatch]);

  const accentColors = theme === "dark"
    ? [...DARK_ACCENT_COLORS]
    : [...ACCENT_COLORS_HOME];

  const refreshData = async (refreshMenu = true) => {
    try {
      if (!user?.id) return;

      dispatch(setDashboardLoading(true));
      if (refreshMenu) {
        await dispatch(getERPAppConfigMenuThunk());
        if (appBottomMenuList.length === 0) {
          setAlertVisible(true);
        } else {
          setAlertVisible(false);
        }
      }
      // setControlsLoader(true);
      setActionLoader(true);
      setIsRefresh(!isRefresh);
      const now = new Date();
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastDay = new Date();
      const fromDateStr = formatDateForAPI(firstDay);
      const toDateStr = formatDateForAPI(lastDay);
      const filters = await dispatch(
        loadDashboardFiltersThunk({
          userId: user.id,
          useCachedControls: true,
        }),
      ).unwrap();
      const branch = filters.branches[0];
      const type = filters.types[0];
      const branchId = branch?.value?.toString() || "";
      const typeId = type?.value?.toString() || "";
      const filtersChanged =
        branchId !== auth.dashboardBranchId ||
        typeId !== auth.dashboardTypeId ||
        fromDateStr !== auth.dashboardFromDate ||
        toDateStr !== auth.dashboardToDate;

      skipNextDashboardFetchRef.current = filtersChanged;
      setFromDate(fromDateStr);
      setToDate(toDateStr);
      batch(() => {
        console.log("inside batch", dashboardBranch)
        if (dashboardBranch) {
          dispatch(setActiveDashboardBranchId(dashboardBranchId));
          dispatch(setActiveDashboardBranch(dashboardBranch || ""));
        } else {
          dispatch(setActiveDashboardBranchId(branchId));
          dispatch(setActiveDashboardBranch(branch?.name || ""));
        }
        dispatch(setActiveDashboardTypeId(typeId));
        dispatch(setActiveDashboardType(type?.name || ""));
        dispatch(setActiveDashboardFromDate(fromDateStr));
        dispatch(setActiveDashboardToDate(toDateStr));
      });
      await dispatch(
        getERPDashboardThunk({
          branch: branchId,
          type: typeId,
          fd: fromDateStr,
          td: toDateStr,
        }),
      );
      dispatch(getLastPunchInThunk())
        .unwrap()
        .then((res) => {
          if (res?.id !== "0" && res?.id !== 0) {
            setAttendance(res);
          } else {
            setAttendance(null);
          }
          setAttendance(res);
        })
        .catch((err) => {
          setAttendance(null);
        });
      const timer = setTimeout(() => {
        dispatch(setDashboardLoading(false));
      }, 2000);
      return () => clearTimeout(timer);
    } catch (error) {
    }
  };

  const pieChartData = filteredDashboard
    .filter((item) => {
      const num = Number(item?.data);
      return (
        item?.title !== "Attendance Code" &&
        item?.data !== "" &&
        !isNaN(num) &&
        num > 0
      );
    })
    .map((item, index) => ({
      value: Number(item?.data),
      color: accentColors[index % accentColors.length],
      text: item?.title,
    }));


  const renderDashboardItem = ({
    item,
    index,
    isFromHtml,
    isFromMenu,
  }: any) => {
    const accent = accentColors[index % accentColors.length];
    const isDark = theme === "dark";

    const hasData = !!item?.data;
    const hasFooter = !!item?.footer;

    return (
      <TouchableOpacity
        key={item?.id || index}
        activeOpacity={0.75}
        onPress={() => {
          if (
            item?.url?.includes(".") ||
            item?.url?.includes("?") ||
            item?.url?.includes("/")
          ) {
            navigation.navigate("Privacy Policy", { item });
          } else {
            navigation.navigate("List", { item });
          }
        }}
        style={{
          width: isFromHtml ? "100%" : isHorizontal ? "100%" : "48%",
          flex: 1,
          marginHorizontal: 4,
          marginBottom: 10,
          borderRadius: 12,
          backgroundColor: isDark ? "#1B2029" : "#FFFFFF",
          borderWidth: 1,
          borderColor: isDark ? "#303744" : "#E9EDF3",
          overflow: "hidden",
         
        }}
      >
        <View style={{ padding: 12 }}>

          {/* HEADER */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                flex: 1,
              }}
            >
              {/* ICON */}
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  backgroundColor: isDark ? accent : accentColors[index % accentColors.length],
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: 10,
                }}
              >
                {typeof item?.icon === "string" &&
                  item.icon.includes("fa fa-") ? (
                  <FontAwesome
                    name={item.icon.replace("fa fa-", "")}
                    color="#FFFFFF"
                    size={19}
                  />
                ) : item?.materialIcon ? (
                  <MaterialIcons
                    name={item.materialIcon || "widgets"}
                    color="#FFFFFF"
                    size={21}
                  />
                ) : (
                  <MaterialIcons
                    name="widgets"
                    color="#FFFFFF"
                    size={20}
                  />
                )}
              </View>

              {/* TITLE */}
              <View style={{ flex: 1 }}>
                <TranslatedText
                  text={item?.title}
                  numberOfLines={2}
                  style={{
                    fontSize: 13,
                    fontWeight: "700",
                    color: isDark ? "#FFFFFF" : "#202938",
                    lineHeight: 18,
                  }}
                />
              </View>
            </View>

            {/* NAVIGATION INDICATOR */}
            <MaterialIcons
              name="chevron-right"
              size={21}
              color={isDark ? "#A6ADBA" : "#778194"}
            />
          </View>

          {/* MAIN CONTENT */}
          <View
            style={{
              marginTop: 15,
              minHeight: 38,
              justifyContent: "center",
            }}
          >
            {loadingPageId === (item.id || String(index)) ? (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingVertical: 8,
                }}
              >
                <ActivityIndicator
                  size="small"
                  color={accent}
                />

                <Text
                  style={{
                    marginLeft: 8,
                    fontSize: 12,
                    color: isDark ? "#A6ADBA" : "#000",
                  }}
                >
                  {t("text85")}
                </Text>
              </View>
            ) : hasData ? (
              <View style={{ flex: 1 }}>
                <Footer
                  textColor={isDark ? '#ffffff' : accent}
                  isFromMenu={isFromMenu}
                  isHorizontal={isHorizontal}
                  footer={item.data}
                  index={index}
                  accentColors={accentColors}
                  isFromListPage={undefined}
                  isForChart={chartType !== ""}
                  chartType={chartType}
                  theme={theme}
                />
              </View>
            ) : (
              <Text
                style={{
                  fontSize: 22,
                  fontWeight: "600",
                  color: isDark ? "#A6ADBA" : "#778194",
                }}
              >
                ---
              </Text>
            )}
          </View>

          {/* FOOTER CONTENT */}
          <View
            style={{
              marginTop: 12,
              paddingTop: 9,
              borderTopWidth: 1,
              borderTopColor: isDark ? "#303744" : "#E9EDF3",
              minHeight: 29,
            }}
          >
            {hasFooter ? (
              <Footer
                textColor={accent}
                isFromMenu={isFromMenu}
                isHorizontal={isHorizontal}
                footer={item.footer}
                index={index}
                accentColors={accentColors}
                isFromListPage={undefined}
                isForChart={chartType !== ""}
                chartType={chartType}
              />
            ) : (
              <Text
                style={{
                  fontSize: 11,
                  color: isDark ? "#A6ADBA" : "#778194",
                }}
              >
                ---
              </Text>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };


  const renderMoreItem = ({
    item,
    index,
    isFromHtml,
    isFromMenu,
  }: any) => {
    return (
      <TouchableOpacity
        onPress={async () => {
          if (
            item?.url.includes(".") ||
            item?.url.includes("?") ||
            item?.url.includes("/")
          ) {
            navigation.navigate("Privacy Policy", { item });
          } else {
            navigation.navigate("List", { item });
          }
        }}
      >
        <BirthdayList html={item?.footer} item={item} />

      </TouchableOpacity>
    )
  }

  const getCurrentMonthRange = useCallback(() => {
    const now = new Date();

    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDay = new Date();

    const from = formatDateForAPI(firstDay);
    const to = formatDateForAPI(lastDay);

    setFromDate(from);
    setToDate(to);
    batch(() => {
      dispatch(setActiveDashboardFromDate(from));
      dispatch(setActiveDashboardToDate(to));
    });
  }, [dispatch]);

  useEffect(() => {
    if (!user?.id) {
      dashboardFiltersAppliedUserRef.current = null;
      return;
    }

    if (
      auth.dashboardFiltersUserId !== user.id ||
      dashboardFiltersAppliedUserRef.current === user.id
    ) {
      return;
    }

    dashboardFiltersAppliedUserRef.current = user.id;
    const branch =
      dashboardBranches.find(
        (item) => String(item?.value) === String(auth.dashboardBranchId),
      ) || dashboardBranches[0];
    const type =
      dashboardTypes.find(
        (item) => String(item?.value) === String(auth.dashboardTypeId),
      ) || dashboardTypes[0];

    batch(() => {
       if (dashboardBranch) {
          dispatch(setActiveDashboardBranchId(dashboardBranchId));
          dispatch(setActiveDashboardBranch(dashboardBranch || ""));
        }else{

      dispatch(setActiveDashboardBranchId(branch?.value?.toString() || ""));
      dispatch(setActiveDashboardBranch(branch?.name || ""));
        } 

      dispatch(setActiveDashboardTypeId(type?.value?.toString() || ""));
      dispatch(setActiveDashboardType(type?.name || ""));
    });
  }, [
    auth.dashboardBranchId,
    auth.dashboardFiltersUserId,
    auth.dashboardTypeId,
    dashboardBranches,
    dashboardTypes,
    dispatch,
    user?.id,
  ]);

  const handleDateChange = useCallback(
    (event: any, selectedDate?: Date) => {

      if (event?.type === "dismissed" || !selectedDate) {
        setShowDatePicker(null);
        return;
      }

      const { type } = showDatePicker!;
      const formatted = formatDateForAPI(selectedDate);
      if (type === "to") {
        if (fromDate) {
          const from = new Date(fromDate.split("-").reverse().join("-"));

          if (selectedDate < from) {
            Alert.alert(t("text86"), t("text87"), [{ text: t("text88") }]);
            return;
          }
        }

        dispatch(setActiveDashboardToDate(formatted));
        setToDate(formatted);
      } else {
        dispatch(setActiveDashboardFromDate(formatted));
        setFromDate(formatted);

        if (toDate) {
          const to = new Date(toDate.split("-").reverse().join("-"));
          if (selectedDate > to) {
            setToDate("");
          }
        }
      }

      setShowDatePicker(null);
    },
    [fromDate, toDate, showDatePicker],
  );

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;

      const loadData = async () => {
        try {
          dispatch(setDashboardLoading(true));
          const skipDashboardFetch = skipNextDashboardFetchRef.current;
          skipNextDashboardFetchRef.current = false;
          const dashboardRequest =
            !skipDashboardFetch &&
              (auth?.dashboardFromDate || fromDate) &&
              (auth?.dashboardToDate || toDate) &&
              (auth?.dashboardBranchId ||
                auth?.dashboardTypeId ||
                auth?.dashboard?.length)
              ? dispatch(
                getERPDashboardThunk({
                  branch: auth?.dashboardBranchId,
                  type:
                    auth?.dashboardTypeId === "all" ||
                      auth?.dashboardTypeId === "ALL"
                      ? ""
                      : auth?.dashboardTypeId || "",
                  fd: auth?.dashboardFromDate || fromDate,
                  td: auth?.dashboardToDate || toDate,
                }),
              ).unwrap()
              : Promise.resolve();
          const menuRequest =
            appDrawerMenuList.length === 0 || appBottomMenuList.length === 0
              ? dispatch(getERPAppConfigMenuThunk()).unwrap()
              : Promise.resolve();
          await Promise.all([dashboardRequest, menuRequest]);

        } catch (error) {
          dispatch(updateAppMenuList([]));

        } finally {
          if (isMounted) {
            dispatch(setDashboardLoading(false));
          }
        }
      };

      loadData();

      return () => {
        isMounted = false;
      };
    }, [
      auth?.dashboardBranchId,
      auth?.dashboardTypeId,
      auth?.dashboardFromDate,
      auth?.dashboardToDate,
      reLoading,
    ]),
  );

  const [tempDate, setTempDate] = useState(new Date());

  useEffect(() => {
    getCurrentMonthRange();
  }, [getCurrentMonthRange, user?.id, reLoading]);


  const parseERPResponse = (response: any) => {
    const parsed =
      typeof response === "string"
        ? JSON.parse(response)
        : response;

    const final =
      parsed?.d
        ? JSON.parse(parsed.d)
        : parsed;

    return final?.data || final || [];
  };

  useEffect(() => {
    if (!fromDate || !toDate) return;

    let isActive = true;

    const fetchListData = async (
      request: Promise<any>,
      label: string,
      setData: (data: any) => void,
      onSuccess?: (data: any) => void,
      onSettled?: () => void,
    ) => {
      let response;
      try {
        response = await request;
      } catch (error) {
        if (isActive) setData([]);
        onSettled?.();
        return;
      }

      try {
        const data = parseERPResponse(response);
        if (isActive) setData(data);
        onSuccess?.(data);
      } catch (error) {
        if (isActive) setData([]);
      } finally {
        onSettled?.();
      }
    };

    const punchInCacheKey = user?.id
      ? buildPunchInListCacheKey(
        user.id,
        user.company_code,
        fromDate,
        toDate,
      )
      : null;

    if (punchInCacheKey) {
      dispatch(
        setPunchInListLoadingKey({
          key: punchInCacheKey,
          loading: true,
        }),
      );
    }

    void fetchListData(
      dispatch(
        getERPListDataThunk({
          page: "PunchIn",
          fromDate,
          toDate,
          param: "",
          branch: "",
        }),
      ).unwrap(),
      "PunchIn",
      setListData,
      punchInCacheKey
        ? (data) =>
          dispatch(
            setPunchInListCache({
              key: punchInCacheKey,
              data,
            }),
          )
        : undefined,
      punchInCacheKey
        ? () =>
          dispatch(
            setPunchInListLoadingKey({
              key: punchInCacheKey,
              loading: false,
            }),
          )
        : undefined,
    );
    void fetchListData(
      dispatch(
        getERPListDataThunk({
          page: "LeaveBalancePendingMobApp",
          fromDate,
          toDate,
          param: "",
          branch: "",
        }),
      ).unwrap(),
      "LeaveBalance",
      setListLeaveBalData,
    );
    void fetchListData(
      dispatch(
        getERPListDataThunk({
          page: "UserShift",
          fromDate,
          toDate,
          param: "",
          branch: "",
        }),
      ).unwrap(),
      "Shift",
      setListShiftData,
    );

    dispatch(getLastPunchInThunk())
      .unwrap()
      .then((response) => {
        if (isActive) {
          const responseId =
            response && "id" in response ? response.id : undefined;
          setAttendance(
            responseId !== "0" && responseId !== 0 ? response : null,
          );
        }
      })
      .catch((error) => {
        if (isActive) setAttendance(null);
      });

    return () => {
      isActive = false;
    };
  }, [dashboard, dispatch, reLoading, fromDate, toDate, user?.id, user?.company_code]);

  const intervalRef = useRef(null);

  useEffect(() => {
    const updateWorkingTime = () => {
      const now = new Date();
      if (now >= breakStart && now < breakEnd) {
        setWorkingTime("Break Time");
        return;
      }
      let diff = now.getTime() - inTimeDate.getTime();
      if (now >= breakEnd) {
        diff -= 60 * 60 * 1000;
      }
      if (diff <= 0) {
        setWorkingTime("00:00:00");
        return;
      }
      const hrs = Math.floor(diff / (1000 * 60 * 60));
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);
      setWorkingTime(
        `${String(hrs).padStart(2, "0")}:${String(mins).padStart(
          2,
          "0",
        )}:${String(secs).padStart(2, "0")}`,
      );
    };

    if (!attendance?.intime) return;
    const [hours, minutes] = attendance?.intime.split(":").map(Number);
    const inTimeDate = new Date();
    inTimeDate.setHours(hours, minutes, 0, 0);
    const shift = listShiftData && listShiftData[0];
    if (!shift) {
      const breakStart = new Date();
      breakStart.setHours(13, 30, 0, 0);
      const breakEnd = new Date();
      breakEnd.setHours(14, 30, 0, 0);
      updateWorkingTime();
      intervalRef.current = setInterval(updateWorkingTime, 1000);
      return () => clearInterval(intervalRef.current);
    }
    const breakStart = new Date();
    const [time, modifier] = shift?.breakstart.split(" ");
    let [brhours, brminutes] = time.split(":").map(Number);
    if (modifier === "PM" && hours !== 12) {
      brhours += 12;
    }
    if (modifier === "AM" && hours === 12) {
      brhours = 0;
    }
    breakStart.setHours(brhours, brminutes, 0, 0);
    const breakEnd = new Date();
    const [brendtime, brendmodifier] = shift.breakend.split(" ");
    let [brendhours, brendminutes] = brendtime.split(":").map(Number);
    if (brendmodifier === "PM" && hours !== 12) {
      brendhours += 12;
    }
    if (modifier === "AM" && hours === 12) {
      brendhours = 0;
    }
    breakEnd.setHours(brendhours, brendminutes, 0, 0);
    updateWorkingTime();
    intervalRef.current = setInterval(updateWorkingTime, 1000);
    return () => clearInterval(intervalRef.current);
  }, [attendance?.intime, listShiftData]);


  const statusCards = useMemo(() => {
    if (!Array.isArray(listData) || listData.length === 0) {
      return [];
    }

    const statusMap = new Map<string, number>();

    listData.forEach((item) => {
      if (!item || typeof item !== "object") {
        return;
      }

      const rawStatus = (item as any)?.status;

      if (typeof rawStatus !== "string") {
        return;
      }

      const status = rawStatus.trim();

      if (!status) {
        return;
      }

      statusMap.set(
        status,
        (statusMap.get(status) ?? 0) + 1
      );
    });

    return Array.from(statusMap, ([status, count]) => ({
      status,
      count,
    }));
  }, [listData]);
  if (isDashboardLoading) return <FullViewLoader isShowTop={false} />;
  if (error) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: theme === "dark" ? "#1B2029" : "white",
        }}
      >
        <ErrorMessage message={error} isShowTop={false} />{" "}
      </View>
    );
  }
  if (!isDashboardLoading && dashboard?.length === 0) {
    return (
      <View
        style={{
          justifyContent: "center",
          backgroundColor: theme === "dark" ? "#1B2029" : "white",
        }}
      >
        <View
          style={{
            height: Dimensions.get("screen").height * 0.75,
            justifyContent: "center",
            alignItems: "center",
            width: "100%",
            backgroundColor: theme === "dark" ? "#1B2029" : "white",
          }}
        >
          <View
            style={{
              backgroundColor:
                theme === "dark" ? "#101318" : ERP_COLOR_CODE.ERP_APP_COLOR,
              padding: 12,
              width: width,
              borderBottomRightRadius: 8,
              borderBottomLeftRadius: 8,
              alignItems: "center",
              alignContent: "center",
            }}
          >
            {showFull && (
              <Animated.View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  alignContent: "center",
                  opacity: fadeAnim,
                  transform: [
                    {
                      translateY: fadeAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [-10, 0],
                      }),
                    },
                    {
                      scale: fadeAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.8, 1],
                      }),
                    },
                  ],
                }}
              >
                <MaterialIcons name="business" size={24} color={"#FFF"} />
                <Text
                  numberOfLines={1}
                  style={{
                    color: "#FFF",
                    fontWeight: "600",
                    fontSize: 16,
                    maxWidth: 280,
                    marginLeft: 8,
                  }}
                >
                  {user?.companyName || ""}
                </Text>
              </Animated.View>
            )}

            {/* Branch + Type Buttons */}
            {isFilterVisible && (
              <>
                <View
                  style={[
                    styles.dateContainer,
                    {
                      marginTop: 8,
                    },
                  ]}
                >
                  {/* Dynamic Render Date Fields */}
                  {isFilterVisible &&
                    controls
                      .filter((x) => x.ctltype === "DATE")
                      .map((item, index) => (
                        <View key={index} style={[styles.dateRow]}>
                          <TouchableOpacity
                            onPress={() =>
                              setShowDatePicker({
                                type: item.field === "fromdate" ? "from" : "to",
                                show: true,
                              })
                            }
                            style={[
                              styles.dateButton,
                              {
                                width: "98%",
                              },
                            ]}
                          >
                            <View
                              style={{
                                flexDirection: "row",
                                alignItems: "center",
                              }}
                            >
                              <MaterialIcons
                                name="calendar-month"
                                size={18}
                                color="#fff"
                                style={{ marginRight: 8 }}
                              />
                              <Text
                                style={[
                                  styles.dateButtonText,
                                  { color: "#FFF" },
                                ]}
                              >
                                {item.field === "fromdate"
                                  ? fromDate || "Select From Date"
                                  : toDate || "Select To Date"}
                              </Text>
                            </View>
                          </TouchableOpacity>
                          {index === 0 && (
                            <View style={{ height: 1, width: 8 }} />
                          )}
                        </View>
                      ))}
                </View>

                {isFilterVisible && (
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      marginTop: 4,
                    }}
                  >
                    {controls
                      .filter(
                        (x) => x.ctltype !== "DATE" && x.field !== "userid" && x.field !== "getrefresh",
                      )
                      .map((item, index) => (
                        <>
                          <View style={{ width: "49.5%" }}>
                            <CustomPicker
                              isForceOpen={false}
                              isValidate={false}
                              label={item.title}
                              selectedValue={() => { }}
                              dtext={
                                item?.title === "Branch"
                                  ? auth?.dashboardBranch || item.dtext
                                  : auth.dashboardType || item?.dtext
                              }
                              onValueChange={(i) => {
                                if (item?.title === "Branch") {
                                  dispatch(
                                    setActiveDashboardBranchId(
                                      i?.value?.toString() || "",
                                    ),
                                  );
                                  dispatch(
                                    setActiveDashboardBranch(i?.name || ""),
                                  );
                                } else {
                                  dispatch(
                                    setActiveDashboardType(i?.name || ""),
                                  );
                                  dispatch(
                                    setActiveDashboardTypeId(
                                      i?.value?.toString() || "",
                                    ),
                                  );
                                }
                                setIsFilterVisible(false);
                              }}
                              options={[]}
                              item={item}
                              errors={null}
                              formValues={null}
                              isFromDashboard={true}
                            />
                          </View>
                        </>
                      ))}
                  </View>
                )}
              </>
            )}
            {showDatePicker?.show && Platform.OS === "ios" && (
              <Modal
                transparent
                animationType="slide"
                supportedOrientations={["portrait", "landscape"]}
                statusBarTranslucent
              >
                <View
                  style={[
                    styles.overlay,
                    (isLandscape || isIpad) && {
                      alignContent: "center",
                      alignItems: "center",
                      // justifyContent:'center'
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.sheet,
                      theme === "dark" && {
                        borderWidth: 1,
                        borderColor: "white",
                        backgroundColor: 'black'
                      },
                      {
                        width: (isLandscape || isIpad) ? "40%" : "100%",
                      },
                    ]}
                  >
                    {/* Divider */}

                    <View
                      style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                        alignItems: "center",
                        paddingHorizontal: 16,
                        paddingVertical: 14,
                      }}
                    >



                      {/* Cancel */}
                      <TouchableOpacity
                        onPress={() => {
                          setShowDatePicker(null);
                        }}
                      >
                        <MaterialIcons name='close' size={24} color={ERP_COLOR_CODE.ERP_ERROR} />
                      </TouchableOpacity>

                      {/* Title */}
                      <Text
                        style={{
                          color: theme === "dark" ? "white" : "black",
                          fontSize: 16,
                          fontWeight: "600",
                        }}
                      >
                        {t("text89")}
                      </Text>
                      {/* Done */}
                      <TouchableOpacity
                        onPress={() => {
                          const formatted = formatDateForAPI(tempDate);

                          if (showDatePicker.type === "from") {
                            setFromDate(formatted);
                            dispatch(setActiveDashboardFromDate(formatted));
                          } else {
                            setToDate(formatted);
                            dispatch(setActiveDashboardToDate(formatted));
                          }
                          setShowDatePicker(null);
                        }}
                      >
                        <MaterialIcons name='done' size={24} color={ERP_COLOR_CODE.ERP_green} />
                      </TouchableOpacity>
                    </View>

                    <View style={styles.divider} />

                    {/* Date Picker */}
                    <DateTimePicker
                      value={
                        showDatePicker.type === "from" && fromDate
                          ? parseCustomDate(fromDate)
                          : showDatePicker.type === "to" && toDate
                            ? parseCustomDate(toDate)
                            : new Date()
                      }
                      mode="date"
                      display="spinner"
                      themeVariant={theme === "dark" ? "dark" : "light"}
                      is24Hour={false}
                      onChange={(event, selectedDate) => {
                        if (selectedDate) {
                          setTempDate(selectedDate);
                        }
                      }}
                      style={[
                        styles.picker,
                        {
                          backgroundColor: theme === "dark" ? '#1B2029' : "#FFFFFF",
                        },
                      ]}
                    />
                  </View>
                </View>
              </Modal>
            )}

            {/* Date Picker */}
            {Platform.OS !== "ios" && showDatePicker?.show && (
              <DateTimePicker
                value={
                  showDatePicker.type === "from" && fromDate
                    ? parseCustomDate(fromDate)
                    : showDatePicker.type === "to" && toDate
                      ? parseCustomDate(toDate)
                      : new Date()
                }
                mode="date"
                onChange={handleDateChange}
                themeVariant={theme === "dark" ? "dark" : "light"}
              />
            )}
          </View>

          {
            dashboard.length === 0 && <>
              {
                user?.company_code?.toLowerCase()?.includes("oeuvre01") ? <View
                  style={{
                    height: Dimensions.get('screen').height * 0.75,
                    justifyContent: 'center',
                    alignItems: 'center',
                    backgroundColor: theme === 'dark' ? '#1B2029' : 'white',
                  }}
                >
                  <View style={{
                    height: 140, width: '100%',
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}>
                    <Image source={ERP_ICON.APP_LOGO} style={[styles.logo,
                    {
                      height: 140,
                      width: 140, marginBottom: 12
                    }
                    ]} resizeMode="contain" />
                    <Text style={{
                      fontSize: 30,
                      fontFamily: "Handlee-Regular",
                      color: theme === 'dark' ? 'white' : 'black'
                    }}>Welcome</Text>
                  </View>
                </View> :
                  <>
                    {
                      attendance?.intime ? <>

                        <View style={{ flex: 1 }}>
                          {
                            attendance?.intime && (
                              <>
                                <View
                                  style={{
                                    marginTop: 2,
                                    marginBottom: 2,
                                    backgroundColor:
                                      theme === "dark" ? "#1B2029" : "#F5F7FB",
                                    flexDirection: "row",
                                    justifyContent: "space-between",
                                    padding: 8,
                                    borderRadius: 4,
                                    alignItems: "center",
                                    marginHorizontal: 8,
                                  }}
                                >
                                  <View
                                    style={{
                                      justifyContent: "center",
                                      alignContent: "center",
                                      alignItems: "center",
                                      flexDirection: "row",
                                      gap: 4,
                                    }}
                                  >
                                    <MaterialIcons
                                      size={14}
                                      color={
                                        theme === "dark" ? "#FFFFFF" : "#778194"
                                      }
                                      name="dashboard"
                                    />
                                    <Text
                                      style={{
                                        color:
                                          theme === "dark" ? "white" : "black",
                                        fontWeight: "600",
                                      }}
                                    >
                                      Today Attendance
                                    </Text>
                                  </View>

                                  <View
                                    style={{
                                      opacity: 0.6,
                                      justifyContent: "center",
                                      alignItems: "center",
                                      borderRadius: 4,
                                    }}
                                  >
                                    <Text
                                      style={{
                                        color:
                                          theme === "dark" ? "#FFFFFF" : "#778194",
                                        fontWeight: "600",
                                      }}
                                    >
                                      {new Date().toLocaleDateString()}
                                    </Text>
                                  </View>
                                </View>
                              </>
                            )}

                          {
                            attendance?.intime && (
                              <>
                                <View style={styles.timeContainer}>
                                  <View style={styles.timeItem}>
                                    <View
                                      style={[
                                        styles.iconTimeContainer,
                                        {
                                          backgroundColor:
                                            theme === "dark" ? "#1B2029" : "#F5F7FB",
                                        },
                                      ]}
                                    >
                                      <MaterialIcons
                                        name="login"
                                        size={22}
                                        color={
                                          theme === "dark"
                                            ? "white"
                                            : ERP_COLOR_CODE.ERP_APP_COLOR
                                        }
                                      />
                                    </View>
                                    <Text
                                      style={[
                                        styles.timeText,
                                        {
                                          color:
                                            theme === "dark" ? "#FFFFFF" : "#202938",
                                        },
                                      ]}
                                    >
                                      {attendance?.intime || "-"}
                                    </Text>
                                    <Text
                                      style={[
                                        styles.labelText,
                                      ]}
                                    >
                                      Check In
                                    </Text>
                                  </View>
                                  <TouchableOpacity
                                    disabled={workingTime !== "00:00:00"}
                                    onPress={() => {
                                      navigation.navigate("Attendance", {
                                        isFor: "Attendance",
                                        isFromBreak: true,
                                      });
                                    }}
                                    style={styles.timeItem}>
                                    <View
                                      style={[
                                        styles.iconTimeContainer,
                                        {
                                          backgroundColor:
                                            theme === "dark" ? "#1B2029" : "#F5F7FB",
                                        },
                                      ]}
                                    >
                                      <MaterialIcons
                                        name="access-time"
                                        size={22}
                                        color={
                                          theme === "dark"
                                            ? "white"
                                            : ERP_COLOR_CODE.ERP_green
                                        }
                                      />
                                    </View>
                                    <Text
                                      style={[
                                        styles.timeText,
                                        {
                                          color:
                                            theme === "dark"
                                              ? "white"
                                              : ERP_COLOR_CODE.ERP_green,
                                        },
                                      ]}
                                    >
                                      {workingTime}
                                    </Text>
                                    <Text
                                      style={[
                                        styles.labelText,
                                      ]}
                                    >
                                      Working Hrs
                                    </Text>
                                  </TouchableOpacity>
                                  {/* Clock Out */}
                                  <TouchableOpacity
                                    onPress={() => {
                                      navigation.navigate("Attendance", {
                                        isFor: "Attendance",
                                        isFromDashboard: true,
                                      });
                                    }}
                                    style={styles.timeItem}
                                  >
                                    <View
                                      style={[
                                        styles.iconTimeContainer,
                                        {
                                          backgroundColor:
                                            theme === "dark" ? "#1B2029" : "#F5F7FB",
                                        },
                                      ]}
                                    >
                                      <MaterialIcons
                                        name="logout"
                                        size={22}
                                        color={
                                          theme === "dark"
                                            ? "white"
                                            : ERP_COLOR_CODE.ERP_ERROR
                                        }
                                      />
                                    </View>
                                    <Text
                                      style={[
                                        styles.timeText,
                                        {
                                          color: ERP_COLOR_CODE.ERP_ERROR,
                                        },
                                      ]}
                                    >
                                      -
                                    </Text>
                                    <Text
                                      style={[
                                        styles.labelText,
                                      ]}
                                    >
                                      Check Out
                                    </Text>
                                  </TouchableOpacity>
                                </View>
                              </>
                            )}


                          {
                            attendance?.intime && (

                              <>


                                <View
                                  style={{
                                    marginTop: 4,
                                    backgroundColor:
                                      theme === "dark" ? "#1B2029" : "#F5F7FB",
                                    flexDirection: "row",
                                    justifyContent: "space-between",
                                    padding: 8,
                                    borderRadius: 4,
                                    alignItems: "center",
                                    marginHorizontal: 8,
                                  }}
                                >
                                  <View
                                    style={{
                                      justifyContent: "center",
                                      alignContent: "center",
                                      alignItems: "center",
                                      flexDirection: "row",
                                      gap: 4,
                                    }}
                                  >
                                    <MaterialIcons
                                      size={14}
                                      color={
                                        theme === "dark" ? "#FFFFFF" : "#778194"
                                      }
                                      name="dashboard"
                                    />
                                    <Text
                                      style={{
                                        color:
                                          theme === "dark" ? "white" : "black",
                                        fontWeight: "600",
                                      }}
                                    >
                                      Attendance Summary
                                    </Text>
                                  </View>

                                  <TouchableOpacity
                                    onPress={() => {
                                      navigation.navigate("MyAttendance", {
                                        isFor: "MyAttendance",
                                      });
                                    }}
                                    style={{
                                      opacity: 0.6,
                                      justifyContent: "center",
                                      alignItems: "center",
                                      borderRadius: 4,
                                    }}
                                  >
                                    <Text
                                      style={{
                                        color:
                                          theme === "dark" ? "#FFFFFF" : "#778194",
                                        fontWeight: "600",
                                      }}
                                    >
                                      View all
                                    </Text>
                                  </TouchableOpacity>
                                </View>
                                <View
                                  style={[
                                    styles.timeContainer,
                                    {
                                      flexDirection: "row",
                                      flexWrap: "wrap",
                                      justifyContent: "space-between",
                                    },
                                  ]}
                                >


                                  {statusCards.length > 0 && statusCards?.map((item) => (
                                    <View
                                      key={item.status}
                                      style={[
                                        styles.timeItem,
                                        {
                                          width: "31%",
                                          marginBottom: 8,
                                        },
                                      ]}
                                    >
                                      {/* <View
                                        style={[
                                          styles.iconTimeContainer,
                                          {
                                            backgroundColor:
                                              theme === "dark" ? "#1B2029" : "#F5F7FB",
                                          },
                                        ]}
                                      >
                                        <MaterialIcons
                                          name="info"
                                          size={22}
                                          color={
                                            theme === "dark"
                                              ? "white"
                                              : ERP_COLOR_CODE.ERP_APP_COLOR
                                          }
                                        />
                                      </View> */}

                                      <Text style={[styles.timeText, {
                                        marginTop: 12
                                      },
                                      {
                                        color:
                                          theme === "dark" ? "#FFFFFF" : "#202938",
                                      },

                                      ]}>
                                        {item.count}
                                      </Text>

                                      <Text
                                        style={[
                                          styles.labelText,
                                          {
                                            textAlign: "center",
                                          },
                                        ]}
                                        numberOfLines={1}
                                      >
                                        {item.status}
                                      </Text>
                                    </View>
                                  ))}
                                </View>
                              </>

                            )}


                          {
                            attendance?.intime && listLeaveBalData.length > 0 && (
                              <LeaveBalanceSection listLeaveBalData={listLeaveBalData} />
                            )}

                          {
                            listShiftData && listShiftData.length > 0 && attendance?.intime && (
                              <>
                                <View
                                  style={{
                                    marginTop: 4,
                                    backgroundColor:
                                      theme === "dark" ? "#1B2029" : "#F5F7FB",
                                    flexDirection: "row",
                                    justifyContent: "space-between",
                                    padding: 8,
                                    borderRadius: 4,
                                    alignItems: "center",
                                    marginHorizontal: 8,
                                  }}
                                >
                                  <View
                                    style={{
                                      justifyContent: "center",
                                      alignContent: "center",
                                      alignItems: "center",
                                      flexDirection: "row",
                                      gap: 4,
                                    }}
                                  >
                                    <MaterialIcons
                                      size={14}
                                      color={
                                        theme === "dark" ? "#FFFFFF" : "#778194"
                                      }
                                      name="dashboard"
                                    />
                                    <Text
                                      style={{
                                        color:
                                          theme === "dark" ? "white" : "black",
                                        fontWeight: "600",
                                      }}
                                    >
                                      Shift Summary
                                    </Text>
                                  </View>

                                </View>
                                <View
                                  style={[
                                    styles.timeContainer,
                                    {
                                      flexDirection: "row",
                                      flexWrap: "wrap",
                                      justifyContent: "space-between",

                                    },

                                  ]}
                                >


                                  {listShiftData.length > 0 &&
                                    listShiftData.map((item, index) => (
                                      <View
                                        key={`${item?.shiftname}-${index}`}
                                        style={[styles.shiftCard,

                                        {
                                          backgroundColor:
                                            theme === "dark" ? "#1B2029" : "#FFFFFF",
                                        }

                                        ]}
                                      >
                                        <View style={styles.shiftHeader}>
                                          <Text style={[styles.shiftNameText,

                                          {
                                            color:
                                              theme === "dark" ? "#FFFFFF" : "#202938",
                                          }
                                          ]}>
                                            {item?.shiftname}
                                          </Text>

                                          <Text style={[styles.workingHoursText,
                                          {
                                            color:
                                              theme === "dark" ? "#FFFFFF" : "#202938",
                                          }
                                          ]}>
                                            {item?.totalworkinghours} hr.
                                          </Text>
                                        </View>

                                        <View style={styles.shiftRow}>
                                          <Text style={[styles.shiftLabel,
                                          {
                                            color:
                                              theme === "dark" ? "#FFFFFF" : "#202938",
                                          }
                                          ]}>Shift Time</Text>
                                          <Text style={[styles.shiftValue, {
                                            color:
                                              theme === "dark" ? "#FFFFFF" : "#202938",
                                          }]}>
                                            {item?.starttime} - {item?.endtime}
                                          </Text>
                                        </View>

                                        <View style={styles.shiftRow}>
                                          <Text style={[styles.shiftLabel, {
                                            color:
                                              theme === "dark" ? "#FFFFFF" : "#202938",
                                          }]}>Break Time</Text>
                                          <Text style={[styles.shiftValue, {
                                            color:
                                              theme === "dark" ? "#FFFFFF" : "#202938",
                                          }]}>
                                            {item?.breakstart} - {item?.breakend}
                                          </Text>
                                        </View>

                                        <View style={styles.shiftRow}>
                                          <Text style={[styles.shiftLabel, {
                                            color:
                                              theme === "dark" ? "#FFFFFF" : "#202938",
                                          }]}>Weekly off</Text>
                                          <Text style={[styles.shiftValue, {
                                            color:
                                              theme === "dark" ? "#FFFFFF" : "#202938",
                                          }]}>
                                            {item?.weekoff}
                                          </Text>
                                        </View>
                                      </View>
                                    ))}
                                </View>
                              </>

                            )}
                        </View>

                      </> : <NoData isShowTop={false} />
                    }
                  </>
              }

            </>
          }
        </View>
      </View>
    );
  }
  // const scrollYY = useRef(new Animated.Value(0)).current;

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      bounces={false}
      style={{
        height: Dimensions.get("screen").height,
        flex: 1,
        backgroundColor: isDashboardLoading
          ? "black"
          : theme === "dark"
            ? "black"
            : "white",
      }}
    >
      <View
        style={{
          backgroundColor:
            theme === "dark" ? "#101318" : ERP_COLOR_CODE.ERP_APP_COLOR,
          padding: !showFull ? 2 : !hideTab ? 8 : 2,
          paddingBottom: 12,
          borderBottomRightRadius: 8,
          borderBottomLeftRadius: 8,
        }}
      >
        {showFull && !hideTab && (
          <Animated.View
            style={{
              justifyContent: "center",
              alignContent: "center",
              alignItems: "center",
              gap: 8,
              flexDirection: "row",
              // transform: [{ translateX }],
            }}
          >
            <MaterialIcons name="business" size={24} color={"#FFF"} />
            <TranslatedText
              numberOfLines={1}
              style={{
                color: "#FFF",
                fontWeight: "600",
                fontSize: 16,
                maxWidth: 280,
              }}
              text={user?.companyName || ""}
            ></TranslatedText>
          </Animated.View>
        )}

        {isLandscape && isFilterVisible && (
          <View style={{ flexDirection: "row" }}>
            <View
              style={[
                styles.dateContainer,
                {
                  marginTop: 8,
                  marginHorizontal: 4,
                },
                {
                  width: "48%",
                },
              ]}
            >
              {isFilterVisible &&
                controls
                  .filter((x) => x.ctltype === "DATE")
                  .map((item, index) => (
                    <View
                      key={index}
                      style={[
                        styles.dateRow,
                        {
                          width: "48%",
                        },
                      ]}
                    >
                      <TouchableOpacity
                        onPress={() =>
                          setShowDatePicker({
                            type: item.field === "fromdate" ? "from" : "to",
                            show: true,
                          })
                        }
                        style={[
                          styles.dateButton,
                          {
                            width: "98%",
                          },
                        ]}
                      >
                        <View
                          style={{ flexDirection: "row", alignItems: "center" }}
                        >
                          <MaterialIcons
                            name="calendar-month"
                            size={18}
                            color="#fff"
                            style={{ marginRight: 8 }}
                          />
                          <TranslatedText
                            numberOfLines={1}
                            text={
                              item.field === "fromdate"
                                ? fromDate || "Select From Date"
                                : toDate || "Select To Date"
                            }
                            style={[styles.dateButtonText, { color: "#FFF" }]}
                          ></TranslatedText>
                        </View>
                      </TouchableOpacity>
                      {index === 0 && <View style={{ height: 1, width: 8 }} />}
                    </View>
                  ))}
            </View>
            <View
              style={{
                width: "50%",
              }}
            >
              {isLandscape && isFilterVisible && (
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    marginTop: 8,
                    marginHorizontal: 4,
                  }}
                >
                  {controls
                    .filter((x) => x.ctltype !== "DATE" && x.field !== "userid")
                    .map((item, index) => (
                      <>
                        <View style={{ width: "49.5%" }}>
                          <CustomPicker
                            isForceOpen={false}
                            isValidate={false}
                            label={item.title}
                            selectedValue={() => { }}
                            dtext={
                              item?.title === "Branch"
                                ? auth?.dashboardBranch || item.dtext
                                : auth.dashboardType || item?.dtext
                            }
                            isFromDashboard={true}
                            onValueChange={(i) => {
                              if (item?.title === "Branch") {
                                dispatch(
                                  setActiveDashboardBranchId(
                                    i?.value?.toString() || "",
                                  ),
                                );
                                dispatch(
                                  setActiveDashboardBranch(i?.name || ""),
                                );
                              } else {
                                dispatch(setActiveDashboardType(i?.name || ""));
                                dispatch(
                                  setActiveDashboardTypeId(
                                    i?.value?.toString() || "",
                                  ),
                                );
                              }
                            }}
                            options={[]}
                            item={item}
                            errors={null}
                            formValues={null}
                          />
                        </View>
                      </>
                    ))}
                </View>
              )}
            </View>
          </View>
        )}

        {!isLandscape && isFilterVisible && (
          <>
            <View
              style={[
                styles.dateContainer,
                {
                  marginTop: 8,
                  marginHorizontal: 4,
                },
              ]}
            >
              {isFilterVisible &&
                controls
                  .filter((x) => x.ctltype === "DATE")
                  .map((item, index) => (
                    <View key={index} style={[styles.dateRow]}>
                      <TouchableOpacity
                        onPress={() =>
                          setShowDatePicker({
                            type: item.field === "fromdate" ? "from" : "to",
                            show: true,
                          })
                        }
                        style={[
                          styles.dateButton,
                          {
                            width: "97.5%",
                          },
                        ]}
                      >
                        <View
                          style={{ flexDirection: "row", alignItems: "center" }}
                        >
                          <MaterialIcons
                            name="calendar-month"
                            size={18}
                            color="#fff"
                            style={{ marginRight: 8 }}
                          />
                          <TranslatedText
                            numberOfLines={1}
                            text={
                              item.field === "fromdate"
                                ? fromDate || "Select From Date"
                                : toDate || "Select To Date"
                            }
                            style={[styles.dateButtonText, { color: "#FFF" }]}
                          ></TranslatedText>
                        </View>
                      </TouchableOpacity>
                      {index === 0 && <View style={{ height: 1, width: 8 }} />}
                    </View>
                  ))}
            </View>

            {!isLandscape && isFilterVisible && (
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  marginTop: 4,
                  marginHorizontal: 4,
                }}
              >
                {controls
                  .filter((x) => x.ctltype !== "DATE" && x.field !== "userid" && x.field != "getrefresh")
                  .map((item, index) => (
                    <>
                      <View style={{ width: "49.5%" }}>
                        <CustomPicker
                          isForceOpen={false}
                          isValidate={false}
                          label={item.title}
                          selectedValue={() => { }}
                          dtext={
                            item?.title === "Branch"
                              ? auth?.dashboardBranch || item.dtext
                              : auth.dashboardType || item?.dtext
                          }
                          onValueChange={(i) => {
                            if (item?.title === "Branch") {
                              dispatch(
                                setActiveDashboardBranchId(
                                  i?.value?.toString() || "",
                                ),
                              );
                              dispatch(setActiveDashboardBranch(i?.name || ""));
                              dispatch(updateSelectedBranchIdsState(""));
                              dispatch(updateSelectedBranchesState(""));
                            } else {
                              dispatch(setActiveDashboardType(i?.name || ""));
                              dispatch(
                                setActiveDashboardTypeId(
                                  i?.value?.toString() || "",
                                ),
                              );
                            }
                          }}
                          options={[]}
                          item={item}
                          errors={null}
                          formValues={null}
                          isFromDashboard={true}
                        />
                      </View>
                    </>
                  ))}
              </View>
            )}
          </>
        )}

        {showDatePicker?.show && Platform.OS === "ios" && (
          <Modal
            transparent
            animationType="slide"
            supportedOrientations={["portrait", "landscape"]}
            statusBarTranslucent
          >
            <View
              style={[
                styles.overlay,
                (isLandscape || isIpad) && {
                  alignContent: "center",
                  alignItems: "center",
                  // justifyContent:'center'
                },
              ]}
            >
              <View
                style={[
                  styles.sheet,
                  theme === "dark" && {
                    borderWidth: 1,
                    borderColor: "white",
                    backgroundColor: 'black'
                  },
                  {
                    width: (isLandscape || isIpad) ? "40%" : "100%",
                  },
                ]}
              >
                {/* Divider */}

                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    paddingHorizontal: 16,
                    paddingVertical: 14,
                  }}
                >
                  {/* Cancel */}
                  <TouchableOpacity
                    onPress={() => {
                      setShowDatePicker(null);
                    }}
                  >
                    <MaterialIcons name='close' size={24} color={ERP_COLOR_CODE.ERP_ERROR} />
                  </TouchableOpacity>



                  {/* Title */}
                  <Text
                    style={{
                      color: theme === "dark" ? "white" : "black",
                      fontSize: 16,
                      fontWeight: "600",
                    }}
                  >
                    {t("text89")}
                  </Text>

                  <TouchableOpacity
                    onPress={() => {
                      const formatted = formatDateForAPI(tempDate);

                      if (showDatePicker.type === "from") {
                        setFromDate(formatted);
                        dispatch(setActiveDashboardFromDate(formatted));
                      } else {
                        setToDate(formatted);
                        dispatch(setActiveDashboardToDate(formatted));
                      }
                      setShowDatePicker(null);
                    }}
                  >
                    <MaterialIcons name='done' size={24} color={ERP_COLOR_CODE.ERP_green} />
                  </TouchableOpacity>


                </View>

                <View style={styles.divider} />

                {/* Date Picker */}
                <DateTimePicker
                  value={
                    showDatePicker.type === "from" && fromDate
                      ? parseCustomDate(fromDate)
                      : showDatePicker.type === "to" && toDate
                        ? parseCustomDate(toDate)
                        : new Date()
                  }
                  themeVariant={theme === "dark" ? "dark" : "light"}
                  mode="date"
                  display="spinner"
                  is24Hour={false}
                  onChange={(event, selectedDate) => {
                    if (selectedDate) {
                      setTempDate(selectedDate);
                    }
                  }}
                  style={[
                    styles.picker,
                    {
                      backgroundColor: theme === 'dark' ? '#1B2029' : "#FFFFFF",
                    },
                  ]}
                />
              </View>
            </View>
          </Modal>
        )}

        {Platform.OS !== "ios" && showDatePicker?.show && (
          <DateTimePicker
            value={
              showDatePicker.type === "from" && fromDate
                ? parseCustomDate(fromDate)
                : showDatePicker.type === "to" && toDate
                  ? parseCustomDate(toDate)
                  : new Date()
            }
            mode="date"
            display={"spinner"}
            is24Hour={false}
            onChange={handleDateChange}
            themeVariant={theme === "dark" ? "dark" : "light"}
          />
        )}
      </View>

      {
        searchText.length > 0 && filteredDashboard?.length === 0 ? <>

          <View
            style={{
              height: Dimensions.get("screen").height - 350,
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: theme === "dark" ? "#1B2029" : "white",
            }}
          >
            <NoData isShowTop={false} />
          </View>

        </> : <FlatList
          data={[""]}
          bounces={false}

          key={
            isLandscape
              ? `${isHorizontal}-landscape1`
              : `${isHorizontal}-portrait1`
          }
          showsVerticalScrollIndicator={false}
          renderItem={() => {
            return (
              <>
                {isDashboardLoading ? (
                  <View
                    style={{
                      height: Dimensions.get("screen").height * 0.75,
                      justifyContent: "center",
                      alignItems: "center",
                      backgroundColor: theme === "dark" ? "#1B2029" : "white",
                    }}
                  >
                    <FullViewLoader isShowTop={false} />
                  </View>
                ) : error ? (
                  <View
                    style={{
                      flex: 1,
                      justifyContent: "center",
                      alignItems: "center",
                      backgroundColor: theme === "dark" ? "#1B2029" : "white",
                    }}
                  >
                    <ErrorMessage message={error} isShowTop={false} />{" "}
                  </View>
                ) : dashboard?.length === 0 && !isDashboardLoading ? (
                  <>
                    {
                      user?.company_code?.toLowerCase()?.includes("oeuvre01") ? <View
                        style={{
                          height: Dimensions.get('screen').height * 0.75,
                          justifyContent: 'center',
                          alignItems: 'center',
                          backgroundColor: theme === 'dark' ? '#1B2029' : 'white',
                        }}
                      >
                        <View style={{
                          height: 140, width: '100%',
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}>
                          <Image source={ERP_ICON.APP_LOGO} style={[styles.logo,
                          {
                            height: 140,
                            width: 140, marginBottom: 12
                          }
                          ]} resizeMode="contain" />
                          <Text style={{
                            fontSize: 30,
                            fontFamily: "Handlee-Regular",
                            color: theme === 'dark' ? 'white' : 'black'
                          }}>Welcome</Text>
                        </View>
                      </View>
                        :
                        <>
                          {
                            user?.company_code?.toLowerCase()?.includes("oeuvre01") ?

                              <View
                                style={{
                                  height: Dimensions.get('screen').height * 0.75,
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                  backgroundColor: theme === 'dark' ? '#1B2029' : 'white',
                                }}
                              >
                                <View style={{
                                  height: 140, width: '100%',
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                }}>
                                  <Image source={ERP_ICON.APP_LOGO} style={[styles.logo,
                                  {
                                    height: 140,
                                    width: 140, marginBottom: 12
                                  }
                                  ]} resizeMode="contain" />
                                  <Text style={{
                                    fontSize: 30,
                                    fontFamily: "Handlee-Regular",
                                    color: theme === 'dark' ? 'white' : 'black'
                                  }}>Welcome</Text>
                                </View>
                              </View>
                              : <View
                                style={{
                                  height: Dimensions.get("screen").height,
                                  justifyContent: "center",
                                  alignItems: "center",
                                  backgroundColor: theme === "dark" ? "#1B2029" : "white",
                                }}
                              >
                                <>
                                  {
                                    attendance?.intime ? <>
                                      <View style={{ flex: 1 }}>
                                        {
                                          attendance?.intime && (
                                            <>
                                              <View
                                                style={{
                                                  marginTop: 2,
                                                  marginBottom: 2,
                                                  backgroundColor:
                                                    theme === "dark" ? "#1B2029" : "#F5F7FB",
                                                  flexDirection: "row",
                                                  justifyContent: "space-between",
                                                  padding: 8,
                                                  borderRadius: 4,
                                                  alignItems: "center",
                                                  marginHorizontal: 8,
                                                }}
                                              >
                                                <View
                                                  style={{
                                                    justifyContent: "center",
                                                    alignContent: "center",
                                                    alignItems: "center",
                                                    flexDirection: "row",
                                                    gap: 4,
                                                  }}
                                                >
                                                  <MaterialIcons
                                                    size={14}
                                                    color={
                                                      theme === "dark" ? "#FFFFFF" : "#778194"
                                                    }
                                                    name="dashboard"
                                                  />
                                                  <Text
                                                    style={{
                                                      color:
                                                        theme === "dark" ? "white" : "black",
                                                      fontWeight: "600",
                                                    }}
                                                  >
                                                    Today Attendance
                                                  </Text>
                                                </View>

                                                <View
                                                  style={{
                                                    opacity: 0.6,
                                                    justifyContent: "center",
                                                    alignItems: "center",
                                                    borderRadius: 4,
                                                  }}
                                                >
                                                  <Text
                                                    style={{
                                                      color:
                                                        theme === "dark" ? "#FFFFFF" : "#778194",
                                                      fontWeight: "600",
                                                    }}
                                                  >
                                                    {new Date().toLocaleDateString()}
                                                  </Text>
                                                </View>
                                              </View>
                                            </>
                                          )}

                                        {
                                          attendance?.intime && (
                                            <>
                                              <View style={styles.timeContainer}>
                                                <View style={styles.timeItem}>
                                                  <View
                                                    style={[
                                                      styles.iconTimeContainer,
                                                      {
                                                        backgroundColor:
                                                          theme === "dark" ? "#1B2029" : "#F5F7FB",
                                                      },
                                                    ]}
                                                  >
                                                    <MaterialIcons
                                                      name="login"
                                                      size={22}
                                                      color={
                                                        theme === "dark"
                                                          ? "white"
                                                          : ERP_COLOR_CODE.ERP_APP_COLOR
                                                      }
                                                    />
                                                  </View>
                                                  <Text
                                                    style={[
                                                      styles.timeText,
                                                      {
                                                        color:
                                                          theme === "dark" ? "#FFFFFF" : "#202938",
                                                      },
                                                    ]}
                                                  >
                                                    {attendance?.intime || "-"}
                                                  </Text>
                                                  <Text
                                                    style={[
                                                      styles.labelText,
                                                    ]}
                                                  >
                                                    Check In
                                                  </Text>
                                                </View>
                                                <TouchableOpacity
                                                  disabled={workingTime !== "00:00:00"}
                                                  onPress={() => {
                                                    navigation.navigate("Attendance", {
                                                      isFor: "Attendance",
                                                      isFromBreak: true,
                                                    });
                                                  }}
                                                  style={styles.timeItem}>
                                                  <View
                                                    style={[
                                                      styles.iconTimeContainer,
                                                      {
                                                        backgroundColor:
                                                          theme === "dark" ? "#1B2029" : "#F5F7FB",
                                                      },
                                                    ]}
                                                  >
                                                    <MaterialIcons
                                                      name="access-time"
                                                      size={22}
                                                      color={
                                                        theme === "dark"
                                                          ? "white"
                                                          : ERP_COLOR_CODE.ERP_green
                                                      }
                                                    />
                                                  </View>
                                                  <Text
                                                    style={[
                                                      styles.timeText,
                                                      {
                                                        color:
                                                          theme === "dark"
                                                            ? "white"
                                                            : ERP_COLOR_CODE.ERP_green,
                                                      },
                                                    ]}
                                                  >
                                                    {workingTime}
                                                  </Text>
                                                  <Text
                                                    style={[
                                                      styles.labelText,
                                                    ]}
                                                  >
                                                    Working Hrs
                                                  </Text>
                                                </TouchableOpacity>
                                                {/* Clock Out */}
                                                <TouchableOpacity
                                                  onPress={() => {
                                                    navigation.navigate("Attendance", {
                                                      isFor: "Attendance",
                                                      isFromDashboard: true,
                                                    });
                                                  }}
                                                  style={styles.timeItem}
                                                >
                                                  <View
                                                    style={[
                                                      styles.iconTimeContainer,
                                                      {
                                                        backgroundColor:
                                                          theme === "dark" ? "#1B2029" : "#F5F7FB",
                                                      },
                                                    ]}
                                                  >
                                                    <MaterialIcons
                                                      name="logout"
                                                      size={22}
                                                      color={
                                                        theme === "dark"
                                                          ? "white"
                                                          : ERP_COLOR_CODE.ERP_ERROR
                                                      }
                                                    />
                                                  </View>
                                                  <Text
                                                    style={[
                                                      styles.timeText,
                                                      {
                                                        color: ERP_COLOR_CODE.ERP_ERROR,
                                                      },
                                                    ]}
                                                  >
                                                    -
                                                  </Text>
                                                  <Text
                                                    style={[
                                                      styles.labelText,
                                                    ]}
                                                  >
                                                    Check Out
                                                  </Text>
                                                </TouchableOpacity>
                                              </View>
                                            </>
                                          )}


                                        {
                                          attendance?.intime && (

                                            <>


                                              <View
                                                style={{
                                                  marginTop: 4,
                                                  backgroundColor:
                                                    theme === "dark" ? "#1B2029" : "#F5F7FB",
                                                  flexDirection: "row",
                                                  justifyContent: "space-between",
                                                  padding: 8,
                                                  borderRadius: 4,
                                                  alignItems: "center",
                                                  marginHorizontal: 8,
                                                }}
                                              >
                                                <View
                                                  style={{
                                                    justifyContent: "center",
                                                    alignContent: "center",
                                                    alignItems: "center",
                                                    flexDirection: "row",
                                                    gap: 4,
                                                  }}
                                                >
                                                  <MaterialIcons
                                                    size={14}
                                                    color={
                                                      theme === "dark" ? "#FFFFFF" : "#778194"
                                                    }
                                                    name="dashboard"
                                                  />
                                                  <Text
                                                    style={{
                                                      color:
                                                        theme === "dark" ? "white" : "black",
                                                      fontWeight: "600",
                                                    }}
                                                  >
                                                    Attendance Summary
                                                  </Text>
                                                </View>

                                                <TouchableOpacity
                                                  onPress={() => {
                                                    navigation.navigate("MyAttendance", {
                                                      isFor: "MyAttendance",
                                                    });
                                                  }}
                                                  style={{
                                                    opacity: 0.6,
                                                    justifyContent: "center",
                                                    alignItems: "center",
                                                    borderRadius: 4,
                                                  }}
                                                >
                                                  <Text
                                                    style={{
                                                      color:
                                                        theme === "dark" ? "#FFFFFF" : "#778194",
                                                      fontWeight: "600",
                                                    }}
                                                  >
                                                    View all
                                                  </Text>
                                                </TouchableOpacity>
                                              </View>
                                              <View
                                                style={[
                                                  styles.timeContainer,
                                                  {
                                                    flexDirection: "row",
                                                    flexWrap: "wrap",
                                                    justifyContent: "space-between",
                                                  },
                                                ]}
                                              >


                                                {statusCards.length > 0 && statusCards?.map((item) => (
                                                  <View
                                                    key={item.status}
                                                    style={[
                                                      styles.timeItem,
                                                      {
                                                        width: "31%",
                                                        marginBottom: 8,
                                                      },
                                                    ]}
                                                  >
                                                    {/* <View
                                        style={[
                                          styles.iconTimeContainer,
                                          {
                                            backgroundColor:
                                              theme === "dark" ? "#1B2029" : "#F5F7FB",
                                          },
                                        ]}
                                      >
                                        <MaterialIcons
                                          name="info"
                                          size={22}
                                          color={
                                            theme === "dark"
                                              ? "white"
                                              : ERP_COLOR_CODE.ERP_APP_COLOR
                                          }
                                        />
                                      </View> */}

                                                    <Text style={[styles.timeText, {
                                                      marginTop: 12
                                                    },
                                                    {
                                                      color:
                                                        theme === "dark" ? "#FFFFFF" : "#202938",
                                                    },

                                                    ]}>
                                                      {item.count}
                                                    </Text>

                                                    <Text
                                                      style={[
                                                        styles.labelText,
                                                        {
                                                          textAlign: "center",
                                                        },
                                                      ]}
                                                      numberOfLines={1}
                                                    >
                                                      {item.status}
                                                    </Text>
                                                  </View>
                                                ))}
                                              </View>
                                            </>

                                          )}


                                        {
                                          attendance?.intime && listLeaveBalData.length > 0 && (
                                            <LeaveBalanceSection listLeaveBalData={listLeaveBalData} />
                                          )}

                                        {
                                          listShiftData && listShiftData?.length > 0 && attendance?.intime && (
                                            <>
                                              <View
                                                style={{
                                                  marginTop: 4,
                                                  backgroundColor:
                                                    theme === "dark" ? "#1B2029" : "#F5F7FB",
                                                  flexDirection: "row",
                                                  justifyContent: "space-between",
                                                  padding: 8,
                                                  borderRadius: 4,
                                                  alignItems: "center",
                                                  marginHorizontal: 8,
                                                }}
                                              >
                                                <View
                                                  style={{
                                                    justifyContent: "center",
                                                    alignContent: "center",
                                                    alignItems: "center",
                                                    flexDirection: "row",
                                                    gap: 4,
                                                  }}
                                                >
                                                  <MaterialIcons
                                                    size={14}
                                                    color={
                                                      theme === "dark" ? "#FFFFFF" : "#778194"
                                                    }
                                                    name="dashboard"
                                                  />
                                                  <Text
                                                    style={{
                                                      color:
                                                        theme === "dark" ? "white" : "black",
                                                      fontWeight: "600",
                                                    }}
                                                  >
                                                    Shift Summary
                                                  </Text>
                                                </View>

                                              </View>
                                              <View
                                                style={[
                                                  styles.timeContainer,
                                                  {
                                                    flexDirection: "row",
                                                    flexWrap: "wrap",
                                                    justifyContent: "space-between",

                                                  },

                                                ]}
                                              >


                                                {listShiftData.length > 0 &&
                                                  listShiftData.map((item, index) => (
                                                    <View
                                                      key={`${item?.shiftname}-${index}`}
                                                      style={[styles.shiftCard,

                                                      {
                                                        backgroundColor:
                                                          theme === "dark" ? "#1B2029" : "#FFFFFF",
                                                      }

                                                      ]}
                                                    >
                                                      <View style={styles.shiftHeader}>
                                                        <Text style={[styles.shiftNameText,

                                                        {
                                                          color:
                                                            theme === "dark" ? "#FFFFFF" : "#202938",
                                                        }
                                                        ]}>
                                                          {item?.shiftname}
                                                        </Text>

                                                        <Text style={[styles.workingHoursText,
                                                        {
                                                          color:
                                                            theme === "dark" ? "#FFFFFF" : "#202938",
                                                        }
                                                        ]}>
                                                          {item?.totalworkinghours} hr.
                                                        </Text>
                                                      </View>

                                                      <View style={styles.shiftRow}>
                                                        <Text style={[styles.shiftLabel,
                                                        {
                                                          color:
                                                            theme === "dark" ? "#FFFFFF" : "#202938",
                                                        }
                                                        ]}>Shift Time</Text>
                                                        <Text style={[styles.shiftValue, {
                                                          color:
                                                            theme === "dark" ? "#FFFFFF" : "#202938",
                                                        }]}>
                                                          {item?.starttime} - {item?.endtime}
                                                        </Text>
                                                      </View>

                                                      <View style={styles.shiftRow}>
                                                        <Text style={[styles.shiftLabel, {
                                                          color:
                                                            theme === "dark" ? "#FFFFFF" : "#202938",
                                                        }]}>Break Time</Text>
                                                        <Text style={[styles.shiftValue, {
                                                          color:
                                                            theme === "dark" ? "#FFFFFF" : "#202938",
                                                        }]}>
                                                          {item?.breakstart} - {item?.breakend}
                                                        </Text>
                                                      </View>

                                                      <View style={styles.shiftRow}>
                                                        <Text style={[styles.shiftLabel, {
                                                          color:
                                                            theme === "dark" ? "#FFFFFF" : "#202938",
                                                        }]}>Weekly off</Text>
                                                        <Text style={[styles.shiftValue, {
                                                          color:
                                                            theme === "dark" ? "#FFFFFF" : "#202938",
                                                        }]}>
                                                          {item?.weekoff}
                                                        </Text>
                                                      </View>
                                                    </View>
                                                  ))}
                                              </View>
                                            </>

                                          )}
                                      </View>

                                    </> : <NoData isShowTop={false} />
                                  }
                                </>
                              </View>
                          }
                        </>


                    }
                  </>

                ) : (
                  <View
                    style={{
                      backgroundColor: theme === "dark" ? "#1B2029" : "white",
                      flex: 1,
                    }}
                  >
                    <>
                      <Animated.FlatList
                        showsVerticalScrollIndicator={false}
                        data={[""]}
                        keyExtractor={(_, i) => i.toString()}
                        onScroll={Animated.event(
                          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                          {
                            useNativeDriver: true,
                          },
                        )}
                        scrollEventThrottle={16}
                        renderItem={() => (
                          <View
                            style={{
                              backgroundColor:
                                theme === "dark" ? "#1B2029" : "white",
                              flex: 1,
                            }}
                          >

                            <View>
                              {pieChartData.length > 0 && (
                                <>
                                  <View
                                    style={{
                                      marginTop: theme === "light" ? 12 : 2,
                                      marginBottom: 2,
                                      backgroundColor:
                                        theme === "dark" ? "#1B2029" : "#F5F7FB",
                                      flexDirection: "row",
                                      justifyContent: "space-between",
                                      padding: 8,
                                      borderRadius: 4,
                                      alignItems: "center",
                                      marginHorizontal: 8,
                                    }}
                                  >
                                    <View
                                      style={{
                                        justifyContent: "center",
                                        alignContent: "center",
                                        alignItems: "center",
                                        flexDirection: "row",
                                        gap: 4,
                                      }}
                                    >
                                      <MaterialIcons
                                        size={14}
                                        color={
                                          theme === "dark" ? "#FFFFFF" : "#778194"
                                        }
                                        name="donut-large"
                                      />
                                      <Text
                                        style={{
                                          color:
                                            theme === "dark" ? "white" : "black",
                                          fontWeight: "600",
                                        }}
                                      >
                                        Chart Data
                                      </Text>
                                    </View>
                                  </View>
                                  <PieChartSection
                                    pieChartData={pieChartData}
                                    navigation={navigation}
                                    t={t}
                                  />
                                </>
                              )}
                              {pieChartData.length === 0 && (
                                <View style={{ marginTop: 12 }} />
                              )}
                            </View>

                            {
                              marqueeItems.length > 0 && <View
                                style={[
                                  styles.dashboardSection,
                                  {
                                    marginLeft: 2,
                                    marginRight: 8,
                                  },
                                ]}
                              >
                                <View
                                  style={{
                                    backgroundColor:
                                      theme === "dark" ? "#1B2029" : "#F5F7FB",
                                    flexDirection: "row",
                                    justifyContent: "space-between",
                                    padding: 8,
                                    borderRadius: 4,
                                    alignItems: "center",
                                  }}
                                >
                                  <View
                                    style={{
                                      justifyContent: "center",
                                      alignContent: "center",
                                      alignItems: "center",
                                      flexDirection: "row",
                                      gap: 4,
                                    }}
                                  >
                                    <MaterialIcons
                                      size={14}
                                      color={theme === "dark" ? "#FFFFFF" : "#778194"}
                                      name="dashboard"
                                    />
                                    <Text
                                      style={{
                                        color: theme === "dark" ? "white" : "black",
                                        fontWeight: "600",
                                      }}
                                    >
                                      Today update
                                    </Text>
                                  </View>


                                </View>
                                <View
                                  style={{
                                    marginRight: 8,
                                  }}
                                >
                                  <FlatList
                                    bounces={false}

                                    key={
                                      isLandscape
                                        ? `${isHorizontal}-landscape3`
                                        : `${isHorizontal}-portrait3`
                                    }
                                    keyboardShouldPersistTaps="handled"
                                    data={marqueeItems}
                                    keyExtractor={(item, index) => index.toString()}
                                    renderItem={({ item, index }) =>
                                      renderMoreItem({
                                        item,
                                        index,
                                        isFromHtml: true,
                                        isFromMenu: true,
                                      })
                                    }
                                    numColumns={isIpad ? 2 : 1}
                                    showsVerticalScrollIndicator={false}
                                  />
                                </View>
                              </View>

                            }
                            <View
                              style={[
                                styles.dashboardSection,
                                {
                                  marginLeft: 2,
                                  marginRight: 8,
                                },
                              ]}
                            >
                              <View
                                style={{
                                  marginBottom: 8,
                                  backgroundColor:
                                    theme === "dark" ? "#1B2029" : "#F5F7FB",
                                  flexDirection: "row",
                                  justifyContent: "space-between",
                                  padding: 8,
                                  borderRadius: 4,
                                  alignItems: "center",
                                }}
                              >
                                <View
                                  style={{
                                    justifyContent: "center",
                                    alignContent: "center",
                                    alignItems: "center",
                                    flexDirection: "row",
                                    gap: 4,
                                  }}
                                >
                                  <MaterialIcons
                                    size={14}
                                    color={theme === "dark" ? "#FFFFFF" : "#778194"}
                                    name="dashboard"
                                  />
                                  <Text
                                    style={{
                                      color: theme === "dark" ? "white" : "black",
                                      fontWeight: "600",
                                    }}
                                  >
                                    Dashboard
                                  </Text>
                                </View>


                              </View>
                              <View
                                style={{
                                  marginRight: 8,
                                }}
                              >
                                <FlatList
                                  bounces={false}

                                  key={
                                    isLandscape
                                      ? `${isHorizontal}-landscape3`
                                      : `${isHorizontal}-portrait3`
                                  }
                                  keyboardShouldPersistTaps="handled"
                                  data={htmlItems}
                                  keyExtractor={(item, index) => index.toString()}
                                  renderItem={({ item, index }) =>
                                    renderDashboardItem({
                                      item,
                                      index,
                                      isFromHtml: true,
                                      isFromMenu: true,
                                    })
                                  }
                                  numColumns={isIpad ? 2 : 1}
                                  showsVerticalScrollIndicator={false}
                                />
                              </View>
                            </View>



                            <View
                              style={[
                                styles.dashboardSection,
                                {
                                  marginLeft: 2,
                                  marginRight: 4,
                                },
                              ]}
                            >
                              <FlatList
                                bounces={false}

                                key={
                                  isLandscape
                                    ? `${isHorizontal}-landscape2`
                                    : `${isHorizontal}-portrait2`
                                }
                                keyboardShouldPersistTaps="handled"
                                data={[...textItems, ...emptyItems]}
                                keyExtractor={(item, index) => index.toString()}
                                numColumns={
                                  isLandscape
                                    ? isHorizontal
                                      ? 2
                                      : 4
                                    : isHorizontal
                                      ? 1
                                      : 2
                                }
                                columnWrapperStyle={
                                  !isHorizontal ? styles.columnWrapper : undefined
                                }
                                renderItem={({ item, index }) =>
                                  renderDashboardItem({
                                    item,
                                    index,
                                    isFromHtml: false,
                                    isFromMenu: false,
                                  })
                                }
                                showsVerticalScrollIndicator={false}
                              />
                            </View>

                            {
                              attendance?.intime && (
                                <>
                                  <View
                                    style={{
                                      marginTop: 2,
                                      marginBottom: 2,
                                      backgroundColor:
                                        theme === "dark" ? "#1B2029" : "#F5F7FB",
                                      flexDirection: "row",
                                      justifyContent: "space-between",
                                      padding: 8,
                                      borderRadius: 4,
                                      alignItems: "center",
                                      marginHorizontal: 8,
                                    }}
                                  >
                                    <View
                                      style={{
                                        justifyContent: "center",
                                        alignContent: "center",
                                        alignItems: "center",
                                        flexDirection: "row",
                                        gap: 4,
                                      }}
                                    >
                                      <MaterialIcons
                                        size={14}
                                        color={
                                          theme === "dark" ? "#FFFFFF" : "#778194"
                                        }
                                        name="dashboard"
                                      />
                                      <Text
                                        style={{
                                          color:
                                            theme === "dark" ? "white" : "black",
                                          fontWeight: "600",
                                        }}
                                      >
                                        Today Attendance
                                      </Text>
                                    </View>

                                    <View
                                      style={{
                                        opacity: 0.6,
                                        justifyContent: "center",
                                        alignItems: "center",
                                        borderRadius: 4,
                                      }}
                                    >
                                      <Text
                                        style={{
                                          color:
                                            theme === "dark" ? "#FFFFFF" : "#778194",
                                          fontWeight: "600",
                                        }}
                                      >
                                        {new Date().toLocaleDateString()}
                                      </Text>
                                    </View>
                                  </View>
                                </>
                              )}

                            {
                              attendance?.intime && (
                                <>
                                  <View style={styles.timeContainer}>
                                    <View style={styles.timeItem}>
                                      <View
                                        style={[
                                          styles.iconTimeContainer,
                                          {
                                            backgroundColor:
                                              theme === "dark" ? "#1B2029" : "#F5F7FB",
                                          },
                                        ]}
                                      >
                                        <MaterialIcons
                                          name="login"
                                          size={22}
                                          color={
                                            theme === "dark"
                                              ? "white"
                                              : ERP_COLOR_CODE.ERP_APP_COLOR
                                          }
                                        />
                                      </View>
                                      <Text
                                        style={[
                                          styles.timeText,
                                          {
                                            color:
                                              theme === "dark" ? "#FFFFFF" : "#202938",
                                          },
                                        ]}
                                      >
                                        {attendance?.intime || "-"}
                                      </Text>
                                      <Text
                                        style={[
                                          styles.labelText,
                                        ]}
                                      >
                                        Check In
                                      </Text>
                                    </View>
                                    <TouchableOpacity
                                      disabled={workingTime !== "00:00:00"}
                                      onPress={() => {
                                        navigation.navigate("Attendance", {
                                          isFor: "Attendance",
                                          isFromBreak: true,
                                        });
                                      }}
                                      style={styles.timeItem}>
                                      <View
                                        style={[
                                          styles.iconTimeContainer,
                                          {
                                            backgroundColor:
                                              theme === "dark" ? "#1B2029" : "#F5F7FB",
                                          },
                                        ]}
                                      >
                                        <MaterialIcons
                                          name="access-time"
                                          size={22}
                                          color={
                                            theme === "dark"
                                              ? "white"
                                              : ERP_COLOR_CODE.ERP_green
                                          }
                                        />
                                      </View>
                                      <Text
                                        style={[
                                          styles.timeText,
                                          {
                                            color:
                                              theme === "dark"
                                                ? "white"
                                                : ERP_COLOR_CODE.ERP_green,
                                          },
                                        ]}
                                      >
                                        {workingTime}
                                      </Text>
                                      <Text
                                        style={[
                                          styles.labelText,
                                        ]}
                                      >
                                        Working Hrs
                                      </Text>
                                    </TouchableOpacity>
                                    {/* Clock Out */}
                                    <TouchableOpacity
                                      onPress={() => {
                                        navigation.navigate("Attendance", {
                                          isFor: "Attendance",
                                          isFromDashboard: true,
                                        });
                                      }}
                                      style={styles.timeItem}
                                    >
                                      <View
                                        style={[
                                          styles.iconTimeContainer,
                                          {
                                            backgroundColor:
                                              theme === "dark" ? "#1B2029" : "#F5F7FB",
                                          },
                                        ]}
                                      >
                                        <MaterialIcons
                                          name="logout"
                                          size={22}
                                          color={
                                            theme === "dark"
                                              ? "white"
                                              : ERP_COLOR_CODE.ERP_ERROR
                                          }
                                        />
                                      </View>
                                      <Text
                                        style={[
                                          styles.timeText,
                                          {
                                            color: ERP_COLOR_CODE.ERP_ERROR,
                                          },
                                        ]}
                                      >
                                        -
                                      </Text>
                                      <Text
                                        style={[
                                          styles.labelText,
                                        ]}
                                      >
                                        Check Out
                                      </Text>
                                    </TouchableOpacity>
                                  </View>
                                </>
                              )}


                            {
                              attendance?.intime && (

                                <>


                                  <View
                                    style={{
                                      marginTop: 4,
                                      backgroundColor:
                                        theme === "dark" ? "#1B2029" : "#F5F7FB",
                                      flexDirection: "row",
                                      justifyContent: "space-between",
                                      padding: 8,
                                      borderRadius: 4,
                                      alignItems: "center",
                                      marginHorizontal: 8,
                                    }}
                                  >
                                    <View
                                      style={{
                                        justifyContent: "center",
                                        alignContent: "center",
                                        alignItems: "center",
                                        flexDirection: "row",
                                        gap: 4,
                                      }}
                                    >
                                      <MaterialIcons
                                        size={14}
                                        color={
                                          theme === "dark" ? "#FFFFFF" : "#778194"
                                        }
                                        name="dashboard"
                                      />
                                      <Text
                                        style={{
                                          color:
                                            theme === "dark" ? "white" : "black",
                                          fontWeight: "600",
                                        }}
                                      >
                                        Attendance Summary
                                      </Text>
                                    </View>

                                    <TouchableOpacity
                                      onPress={() => {
                                        navigation.navigate("MyAttendance", {
                                          isFor: "MyAttendance",
                                        });
                                      }}
                                      style={{
                                        opacity: 0.6,
                                        justifyContent: "center",
                                        alignItems: "center",
                                        borderRadius: 4,
                                      }}
                                    >
                                      <Text
                                        style={{
                                          color:
                                            theme === "dark" ? "#FFFFFF" : "#778194",
                                          fontWeight: "600",
                                        }}
                                      >
                                        View all
                                      </Text>
                                    </TouchableOpacity>
                                  </View>
                                  <View
                                    style={[
                                      styles.timeContainer,
                                      {
                                        flexDirection: "row",
                                        flexWrap: "wrap",
                                        justifyContent: "space-between",
                                      },
                                    ]}
                                  >


                                    {statusCards.length > 0 && statusCards?.map((item) => (
                                      <View
                                        key={item.status}
                                        style={[
                                          styles.timeItem,
                                          {
                                            width: "31%",
                                            marginBottom: 8,
                                          },
                                        ]}
                                      >
                                        {/* <View
                                        style={[
                                          styles.iconTimeContainer,
                                          {
                                            backgroundColor:
                                              theme === "dark" ? "#1B2029" : "#F5F7FB",
                                          },
                                        ]}
                                      >
                                        <MaterialIcons
                                          name="info"
                                          size={22}
                                          color={
                                            theme === "dark"
                                              ? "white"
                                              : ERP_COLOR_CODE.ERP_APP_COLOR
                                          }
                                        />
                                      </View> */}

                                        <Text style={[styles.timeText, {
                                          marginTop: 12
                                        },
                                        {
                                          color:
                                            theme === "dark" ? "#FFFFFF" : "#202938",
                                        },

                                        ]}>
                                          {item.count}
                                        </Text>

                                        <Text
                                          style={[
                                            styles.labelText,
                                            {
                                              textAlign: "center",
                                            },
                                          ]}
                                          numberOfLines={1}
                                        >
                                          {item.status}
                                        </Text>
                                      </View>
                                    ))}
                                  </View>
                                </>

                              )}


                            {
                              attendance?.intime && listLeaveBalData.length > 0 && (
                                <LeaveBalanceSection listLeaveBalData={listLeaveBalData} />
                              )}

                            {
                              listShiftData && listShiftData?.length > 0 && attendance?.intime && (
                                <>
                                  <View
                                    style={{
                                      marginTop: 4,
                                      backgroundColor:
                                        theme === "dark" ? "#1B2029" : "#F5F7FB",
                                      flexDirection: "row",
                                      justifyContent: "space-between",
                                      padding: 8,
                                      borderRadius: 4,
                                      alignItems: "center",
                                      marginHorizontal: 8,
                                    }}
                                  >
                                    <View
                                      style={{
                                        justifyContent: "center",
                                        alignContent: "center",
                                        alignItems: "center",
                                        flexDirection: "row",
                                        gap: 4,
                                      }}
                                    >
                                      <MaterialIcons
                                        size={14}
                                        color={
                                          theme === "dark" ? "#FFFFFF" : "#778194"
                                        }
                                        name="dashboard"
                                      />
                                      <Text
                                        style={{
                                          color:
                                            theme === "dark" ? "white" : "black",
                                          fontWeight: "600",
                                        }}
                                      >
                                        Shift Summary
                                      </Text>
                                    </View>

                                  </View>
                                  <View
                                    style={[
                                      styles.timeContainer,
                                      {
                                        flexDirection: "row",
                                        flexWrap: "wrap",
                                        justifyContent: "space-between",

                                      },

                                    ]}
                                  >


                                    {listShiftData.length > 0 &&
                                      listShiftData.map((item, index) => (
                                        <View
                                          key={`${item?.shiftname}-${index}`}
                                          style={[styles.shiftCard,

                                          {
                                            backgroundColor:
                                              theme === "dark" ? "#1B2029" : "#FFFFFF",
                                          }

                                          ]}
                                        >
                                          <View style={styles.shiftHeader}>
                                            <Text style={[styles.shiftNameText,

                                            {
                                              color:
                                                theme === "dark" ? "#FFFFFF" : "#202938",
                                            }
                                            ]}>
                                              {item?.shiftname}
                                            </Text>

                                            <Text style={[styles.workingHoursText,
                                            {
                                              color:
                                                theme === "dark" ? "#FFFFFF" : "#202938",
                                            }
                                            ]}>
                                              {item?.totalworkinghours} hr.
                                            </Text>
                                          </View>

                                          <View style={styles.shiftRow}>
                                            <Text style={[styles.shiftLabel,
                                            {
                                              color:
                                                theme === "dark" ? "#FFFFFF" : "#202938",
                                            }
                                            ]}>Shift Time</Text>
                                            <Text style={[styles.shiftValue, {
                                              color:
                                                theme === "dark" ? "#FFFFFF" : "#202938",
                                            }]}>
                                              {item?.starttime} - {item?.endtime}
                                            </Text>
                                          </View>

                                          <View style={styles.shiftRow}>
                                            <Text style={[styles.shiftLabel, {
                                              color:
                                                theme === "dark" ? "#FFFFFF" : "#202938",
                                            }]}>Break Time</Text>
                                            <Text style={[styles.shiftValue, {
                                              color:
                                                theme === "dark" ? "#FFFFFF" : "#202938",
                                            }]}>
                                              {item?.breakstart} - {item?.breakend}
                                            </Text>
                                          </View>

                                          <View style={styles.shiftRow}>
                                            <Text style={[styles.shiftLabel, {
                                              color:
                                                theme === "dark" ? "#FFFFFF" : "#202938",
                                            }]}>Weekly off</Text>
                                            <Text style={[styles.shiftValue, {
                                              color:
                                                theme === "dark" ? "#FFFFFF" : "#202938",
                                            }]}>
                                              {item?.weekoff}
                                            </Text>
                                          </View>
                                        </View>
                                      ))}
                                  </View>
                                </>

                              )}


                          </View>
                        )}
                      />

                      {
                        user?.company_code?.toLowerCase()?.includes("oeuvre01") && <View style={{
                          height: 350, width: '100%',
                          alignContent: 'center',
                          alignItems: 'center',
                          alignSelf: 'center',
                          justifyContent: "center"
                        }}>
                          <Image source={ERP_ICON.APP_LOGO} style={[styles.logo,
                          {
                            height: 140,
                            width: 140, marginBottom: 12
                          }
                          ]} resizeMode="contain" />
                          <Text style={{
                            fontSize: 30,
                            fontFamily: "Handlee-Regular",
                            color: theme === 'dark' ? 'white' : 'black'
                          }}>Welcome</Text>
                        </View>
                      }

                    </>
                  </View>
                )}
              </>
            );
          }}
        />

      }

      {appBottomMenuList.length === 0 && alertVisible && (
        <CustomAlert
          visible={alertVisible}
          title={"No menu available"}
          message={"Please contact your administrator."}
          type={"error"}
          onClose={() => {
            setAlertVisible(false);
          }}
          isSettingVisible={false}
          actionLoader={undefined}
          closeHide={false}
        />
      )}
      {
        !user?.company_code?.toLowerCase()?.includes("oeuvre01") && <GreetingBottomSheet
          visible={visibleAI}
          message={aiMessage}
          onClose={() => setVisibleAI(false)}
        />
      }
      <View style={{ height: 180, backgroundColor: theme === 'dark' ? '#151A22' : '#FFFFFF' }} />
    </ScrollView>
  );
};

export default HomeScreen;
