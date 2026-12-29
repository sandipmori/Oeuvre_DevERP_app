
import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Text,
  TouchableOpacity,
  View,
  Modal,
  Animated,
  TouchableWithoutFeedback,
  ScrollView,
  useWindowDimensions,
  TextInput,
  Platform,
  Keyboard,
  BackHandler,
} from "react-native";

import { useAppDispatch, useAppSelector } from "../../../../store/hooks";
import { styles } from "../page_style";
import { ERP_COLOR_CODE } from "../../../../utils/constants";
import { getDDLThunk } from "../../../../store/slices/dropdown/thunk";
import MaterialIcons from "@react-native-vector-icons/material-icons";
import FullViewLoader from "../../../../components/loader/FullViewLoader";
import useTranslations from "../../../../hooks/useTranslations";
import InputError from "../../../../components/error/InputError";
import NoData from "../../../../components/no_data/NoData";
import TranslatedText from "../../tabs/home/TranslatedText";

import {
  updateSelectedBranchesState,
} from "../../../../store/slices/auth/authSlice";

import DeviceInfo from "react-native-device-info";

const CustomMultiplePicker = ({
  isValidate,
  label,
  selectedValue,
  onValueChange,
  item,
  errors,
  dtext,
  isForceOpen,
  isForMultipleSelection = false,
  options: initialOptions = [],
  theme
}: any) => {
  const { t } = useTranslations();
 
  const { height, width } = useWindowDimensions();
  const isLandscape = width > height;
  const isIpad =
    (Platform.OS === "ios" && Platform.isPad) ||
    DeviceInfo.isTablet() ||
    Platform.isTV;

  const SCREEN_HEIGHT = height;

  const dispatch = useAppDispatch();

 
  const {
    user,
    selectedBranches = [],
  } = useAppSelector((state) => state?.auth);

  const isDark = theme === "dark";

  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<any[]>(initialOptions || []);
  const [loader, setLoader] = useState(false);

  const [search, setSearch] = useState("");
  const [selectedOption, setSelectedOption] = useState("");

  // Temporary multi-selection
  const [tempSelectedOptions, setTempSelectedOptions] = useState<any[]>([]);

  // API cache
  const optionsCache = useRef<{ [key: string]: any[] }>({});

  // Bottom sheet animation
  const slideAnim = useRef(
    new Animated.Value(SCREEN_HEIGHT)
  ).current;

  const sheetHeight = SCREEN_HEIGHT * 0.75;

  const isTabletLayout = isIpad || isLandscape;

  const sheetWidth = isIpad
    ? "60%"
    : isLandscape
      ? "50%"
      : "100%";

  const sheetLeft = isIpad
    ? "20%"
    : isLandscape
      ? "25%"
      : "0%";

  const backgroundColor = isDark ? "#1B2029" : ERP_COLOR_CODE.ERP_WHITE;
  const textColor = isDark ? "#FFFFFF" : ERP_COLOR_CODE.ERP_BLACK;
  const secondaryColor = isDark ? "#A6ADBA" : ERP_COLOR_CODE.ERP_888;

  const borderColor = isDark ? "#303744" : "#E9EDF3";

  // Sync single selected value
  useEffect(() => {
    if (!isForMultipleSelection) {
      setSelectedOption(dtext || "");
    }
  }, [dtext, isForMultipleSelection]);

  // Filter options, keep value -1 at last
  const filteredOptions = useMemo(() => {
    const minusOneItem = options.filter(
      (opt: any) => opt.value === -1 || opt.value === "-1"
    );

    const otherOptions = options.filter(
      (opt: any) => opt.value !== -1 && opt.value !== "-1"
    );

    let result = otherOptions;

    if (search.trim()) {
      const lower = search.toLowerCase().trim();

      result = otherOptions.filter((opt: any) =>
        opt?.name?.toLowerCase().includes(lower)
      );
    }

    return [...result, ...minusOneItem];
  }, [search, options]);

  // Open animation
  const openBottomSheet = useCallback(() => {
    slideAnim.setValue(SCREEN_HEIGHT);

    Animated.timing(slideAnim, {
      toValue: SCREEN_HEIGHT - sheetHeight,
      duration: 250,
      useNativeDriver: false,
    }).start();
  }, [SCREEN_HEIGHT, sheetHeight, slideAnim]);

  // Close animation
  const closeBottomSheet = useCallback(() => {
    Keyboard.dismiss();

    Animated.timing(slideAnim, {
      toValue: SCREEN_HEIGHT,
      duration: 200,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished) {
        setOpen(false);
        setSearch("");
      }
    });
  }, [SCREEN_HEIGHT, slideAnim]);

  // Fetch options and open sheet
  const handleOpen = useCallback(async () => {
    if (item?.disabled === "1") return;

    if (open) {
      closeBottomSheet();
      return;
    }

    // Initialize temporary selections
    setTempSelectedOptions([...selectedBranches]);

    setSearch("");
    setOpen(true);

    openBottomSheet();

    const whereCondition = !isForceOpen
      ? `UserID in (${user?.id}, -1)`
      : item?.ddlwhere;

    const cacheKey = `${item?.dtlid}_${whereCondition || ""}`;

    if (item?.dtlid && optionsCache.current[cacheKey]) {
      setOptions(optionsCache.current[cacheKey]);
      return;
    }

    setLoader(true);

    try {
      const res = await dispatch(
        getDDLThunk({
          dtlid: item?.dtlid,
          where: whereCondition,
        })
      ).unwrap();

      const data = res?.data ?? [];

      setOptions(data);

      if (item?.dtlid) {
        optionsCache.current[cacheKey] = data;
      }
    } catch (error) {
      setOptions([]);
    } finally {
      setLoader(false);
    }
  }, [
    open,
    closeBottomSheet,
    openBottomSheet,
    dispatch,
    item?.dtlid,
    item?.ddlwhere,
    item?.disabled,
    isForceOpen,
    user?.id,
    selectedBranches,
  ]);

  // Android back button
  useEffect(() => {
    if (!open) return;

    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        closeBottomSheet();
        return true;
      }
    );

    return () => subscription.remove();
  }, [open, closeBottomSheet]);

  // Multi selection toggle
  const toggleSelection = useCallback((opt: any) => {
    setTempSelectedOptions((prev) => {
      const exists = prev.some(
        (selected: any) => selected.value === opt.value
      );

      if (exists) {
        return prev.filter(
          (selected: any) => selected.value !== opt.value
        );
      }

      return [...prev, opt];
    });
  }, []);

  // Check selected
  const isSelected = useCallback(
    (opt: any) => {
      return tempSelectedOptions.some(
        (selected: any) => selected.value === opt.value
      );
    },
    [tempSelectedOptions]
  );

  // Select all / deselect all filtered options
  const handleSelectAll = () => {
    const filteredValues = filteredOptions.map(
      (opt: any) => opt.value
    );

    const allSelected = filteredValues.every((value: any) =>
      tempSelectedOptions.some(
        (selected: any) => selected.value === value
      )
    );

    if (allSelected) {
      setTempSelectedOptions((prev) =>
        prev.filter(
          (selected: any) =>
            !filteredValues.includes(selected.value)
        )
      );
    } else {
      setTempSelectedOptions((prev) => {
        const newOptions = filteredOptions.filter(
          (opt: any) =>
            !prev.some(
              (selected: any) => selected.value === opt.value
            )
        );

        return [...prev, ...newOptions];
      });
    }
  };

  // Clear all
  const handleClearAll = () => {
    setTempSelectedOptions([]);
  };

  // Save selection
  const handleDone = () => {
    if (isForMultipleSelection) {
      // Parent callback handles Redux update
      onValueChange(tempSelectedOptions);
    }

    closeBottomSheet();
  };

  const allFilteredSelected =
    filteredOptions.length > 0 &&
    filteredOptions.every((opt: any) => isSelected(opt));

  return (
    <View style={{ marginVertical: 0 }}>

      {/* PICKER FIELD */}
      <TouchableOpacity
        style={[
          styles.pickerBox1,
          item?.disabled === "1" && styles.disabledBox,
          {
            marginTop: 4,
            height: isForMultipleSelection && selectedBranches.length > 0 ? 48 : 46,
            backgroundColor: isDark ? "#1B2029" : "#FFFFFF",
            borderColor: isDark ? "#303744" : "#E9EDF3",
          }
        ]}
        activeOpacity={0.7}
        disabled={item?.disabled === "1"}
        onPress={handleOpen}
      >
        <View style={{ flex: 1 }}>
          <TranslatedText
            text={
              isForMultipleSelection
                ? selectedBranches.length > 0
                  ? selectedBranches
                      .map((opt: any) => opt.name)
                      .join(", ")
                  : `Select ${label}`
                : selectedOption || `Select ${label}`
            }
            numberOfLines={1}
            style={{
              flex: 1,
              color: isDark ? "#FFFFFF" : ERP_COLOR_CODE.ERP_APP_COLOR,
              fontWeight: "600",
            }}
          />

          {isForMultipleSelection &&
            selectedBranches.length > 0 && (
              <Text
                style={{
                  color: secondaryColor,
                  fontSize: 11,
                  marginTop: 3,
                }}
              >
                {selectedBranches.length} items selected
              </Text>
            )}
        </View>

        <MaterialIcons
          name={open ? "arrow-drop-up" : "arrow-drop-down"}
          size={24}
          color={textColor}
        />
      </TouchableOpacity>

      {/* BOTTOM SHEET MODAL */}
      <Modal
        transparent
        visible={open}
        statusBarTranslucent
        onRequestClose={closeBottomSheet}
        supportedOrientations={["portrait", "landscape"]}
        animationType="none"
      >
        <View style={{ flex: 1 }}>

          {/* BACKDROP */}
          <TouchableWithoutFeedback onPress={closeBottomSheet}>
            <View
              style={{
                flex: 1,
                backgroundColor: "#00000099",
              }}
            />
          </TouchableWithoutFeedback>

          {/* ANIMATED BOTTOM SHEET */}
          <Animated.View
            style={{
              position: "absolute",
              top: slideAnim,
              height: sheetHeight,
              width: sheetWidth,
              left: sheetLeft,
              backgroundColor,
              paddingHorizontal: 16,
              paddingTop: 12,
              paddingBottom: Platform.OS === "ios" ? 22 : 12,
              borderTopLeftRadius: 22,
              borderTopRightRadius: 22,
              borderWidth: isTabletLayout ? 1 : 0,
              borderColor: isDark ? "#303744" : ERP_COLOR_CODE.ERP_APP_COLOR,
              overflow: "hidden",
            }}
          >

            {/* HANDLE */}
            <View
              style={{
                alignItems: "center",
                marginBottom: 15,
              }}
            >
              <View
                style={{
                  width: 42,
                  height: 5,
                  borderRadius: 10,
                  backgroundColor: isDark ? "#303744" : "#E9EDF3",
                }}
              />
            </View>

            {/* HEADER */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 15,
              }}
            >
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 18,
                    fontWeight: "700",
                    color: textColor,
                  }}
                >
                  {t("text.text34")} {label}
                </Text>

                <Text
                  style={{
                    color: secondaryColor,
                    fontSize: 12,
                    marginTop: 4,
                  }}
                >
                  Select one or more options
                </Text>
              </View>

              <TouchableOpacity
                onPress={closeBottomSheet}
                style={{
                  height: 34,
                  width: 34,
                  borderRadius: 20,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: isDark ? "#303744" : "#F5F7FB",
                }}
              >
                <MaterialIcons
                  name="close"
                  size={21}
                  color={textColor}
                />
              </TouchableOpacity>
            </View>

            {/* SELECTED COUNT */}
            {isForMultipleSelection && (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: 12,
                  borderRadius: 10,
                  marginBottom: 14,
                  backgroundColor: isDark ? "#222A36" : "#E8EDFF",
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                  }}
                >
                  <MaterialIcons
                    name="check-circle"
                    size={19}
                    color={isDark ? "#263553" : ERP_COLOR_CODE.ERP_APP_COLOR}
                  />

                  <Text
                    style={{
                      marginLeft: 7,
                      fontSize: 13,
                      fontWeight: "600",
                      color: textColor,
                    }}
                  >
                    {tempSelectedOptions.length} Selected
                  </Text>
                </View>

                <TouchableOpacity onPress={handleClearAll}>
                  <Text
                    style={{
                      color: isDark ? "#263553" : ERP_COLOR_CODE.ERP_APP_COLOR,
                      fontWeight: "600",
                      fontSize: 13,
                    }}
                  >
                    Clear All
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* SEARCH */}
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                height: 46,
                borderRadius: 10,
                borderWidth: 1,
                borderColor,
                paddingHorizontal: 12,
                marginBottom: 14,
              }}
            >
              <MaterialIcons
                name="search"
                size={22}
                color={secondaryColor}
              />

              <TextInput
                placeholder="Search options..."
                placeholderTextColor={secondaryColor}
                value={search}
                onChangeText={setSearch}
                style={{
                  flex: 1,
                  marginLeft: 8,
                  paddingVertical: 0,
                  fontSize: 14,
                  color: textColor,
                }}
              />

              {search.length > 0 && (
                <TouchableOpacity onPress={() => setSearch("")}>
                  <MaterialIcons
                    name="cancel"
                    size={20}
                    color={secondaryColor}
                  />
                </TouchableOpacity>
              )}
            </View>

            {/* LIST HEADER */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 10,
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "700",
                  color: secondaryColor,
                }}
              >
                AVAILABLE OPTIONS ({filteredOptions.length})
              </Text>

              {isForMultipleSelection && (
                <TouchableOpacity onPress={handleSelectAll}>
                  <Text
                    style={{
                      color: isDark ? "#263553" : ERP_COLOR_CODE.ERP_APP_COLOR,
                      fontSize: 12,
                      fontWeight: "600",
                    }}
                  >
                    {allFilteredSelected
                      ? "Deselect All"
                      : "Select All"}
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {/* OPTIONS LIST */}
            <View style={{ flex: 1 }}>
              {loader ? (
                <FullViewLoader isShowTop={false} />
              ) : filteredOptions.length > 0 ? (
                <ScrollView
                  bounces={false}
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{
                    paddingBottom: 15,
                  }}
                >
                  {filteredOptions.map((opt: any, index: number) => {
                    const selected = isForMultipleSelection
                      ? isSelected(opt)
                      : selectedOption === opt.name;

                    return (
                      <TouchableOpacity
                        key={`${opt?.value}-${index}`}
                        activeOpacity={0.7}
                        onPress={() => {
                          if (isForMultipleSelection) {
                            toggleSelection(opt);
                          } else {
                            onValueChange(
                              isForceOpen ? opt.value : opt
                            );

                            setSelectedOption(opt.name);
                            closeBottomSheet();
                          }
                        }}
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          paddingVertical: 14,
                          paddingHorizontal: 14,
                          marginBottom: 9,
                          borderRadius: 12,
                          borderWidth: 1,
                          borderColor: selected
                            ? isDark ? "#263553" : ERP_COLOR_CODE.ERP_APP_COLOR
                            : borderColor,
                          backgroundColor: selected
                            ? isDark
                              ? "#263553"
                              : "#E8EDFF"
                            : backgroundColor,
                        }}
                      >
                        <View style={{ flex: 1 }}>
                          <Text
                            style={{
                              fontSize: 14,
                              fontWeight: selected ? "700" : "500",
                              color: textColor,
                            }}
                          >
                            {opt?.name}
                          </Text>
                        </View>

                        <MaterialIcons
                          name={
                            selected
                              ? "check-circle"
                              : "radio-button-unchecked"
                          }
                          size={22}
                          color={
                            selected
                              ? "#FFFFFF"
                              : secondaryColor
                          }
                        />
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              ) : (
                <View
                  style={{
                    flex: 1,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <NoData isShowTop={false} />

                  {search.length > 0 && (
                    <Text
                      style={{
                        marginTop: 8,
                        color: secondaryColor,
                        fontSize: 12,
                      }}
                    >
                      No matching options found
                    </Text>
                  )}
                </View>
              )}
            </View>

            {/* FOOTER */}
            {isForMultipleSelection && (
              <View
                style={{
                  flexDirection: "row",
                  paddingTop: 12,
                  gap: 10,
                  borderTopWidth: 1,
                  borderTopColor: borderColor,
                }}
              >
                <TouchableOpacity
                  onPress={closeBottomSheet}
                  style={{
                    flex: 1,
                    height: 46,
                    borderRadius: 10,
                    borderWidth: 1,
                    borderColor,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{
                      color: textColor,
                      fontSize: 14,
                      fontWeight: "600",
                    }}
                  >
                    Cancel
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleDone}
                  style={{
                    flex: 1,
                    height: 46,
                    borderRadius: 10,
                    backgroundColor: isDark ? "#263553" : ERP_COLOR_CODE.ERP_APP_COLOR,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{
                      color: "#FFFFFF",
                      fontSize: 14,
                      fontWeight: "700",
                    }}
                  >
                    Done ({tempSelectedOptions.length})
                  </Text>
                </TouchableOpacity>
              </View>
            )}

          </Animated.View>
        </View>
      </Modal>

      {/* VALIDATION */}
      {isForceOpen && errors?.[item?.field] && (
        <InputError error={errors[item.field]} />
      )}
    </View>
  );
};

export default memo(CustomMultiplePicker);
