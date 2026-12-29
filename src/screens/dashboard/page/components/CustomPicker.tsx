
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  TouchableOpacity,
  View,
  Modal,
  Animated,
  TouchableWithoutFeedback,
  ScrollView,
  TextInput,
  useWindowDimensions,
  Platform,
  Keyboard,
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
import { getDashboardIcon } from "../../../../utils/helpers";
import LableInfo from "./LableInfo";
import DeviceInfo from "react-native-device-info";

const CustomPicker = ({
  isValidate,
  label,
  selectedValue,
  onValueChange,
  item,
  errors,
  dtext,
  isForceOpen,
  isForMultipleSelection = false,
  isFromDashboard = false,
  isFromChild = false,
  theme
 }: any) => {
  const { t } = useTranslations();
   const { height, width } = useWindowDimensions();

  const isLandscape = width > height;
  const isTablet =
    (Platform.OS === "ios" && Platform.isPad) ||
    DeviceInfo.isTablet() ||
    Platform.isTV;

  const dispatch = useAppDispatch(); 
  const { user } = useAppSelector((state) => state?.auth);

  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<any[]>([]);
  const [loader, setLoader] = useState(false);
  const [selectedOption, setSelectedOption] = useState(dtext || "");
  const [searchText, setSearchText] = useState("");

  const optionsCache = useRef<{ [key: string]: any[] }>({});
  const slideAnim = useRef(new Animated.Value(height)).current;

  const isDark = theme === "dark";

  useEffect(() => {
    setSelectedOption(dtext || "");
  }, [dtext]);

  // Bottom sheet open animation
  const openBottomSheet = () => {
    setOpen(true);

    slideAnim.setValue(height);

    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 280,
      useNativeDriver: true,
    }).start();
  };

  // Bottom sheet close animation
  const closeBottomSheet = () => {
    Keyboard.dismiss();

    Animated.timing(slideAnim, {
      toValue: height,
      duration: 220,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        setOpen(false);
        setSearchText("");
      }
    });
  };

  // Fetch dropdown options
  const handleOpen = useCallback(async () => {
    if (open) return;

    setSearchText("");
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
  }, [open, dispatch, item?.dtlid, item?.ddlwhere, isForceOpen, user?.id]);

  // Search filtering
  const filteredOptions = options.filter((opt: any) =>
    String(opt?.name || "")
      .toLowerCase()
      .includes(searchText.trim().toLowerCase())
  );

  const selectOption = (opt: any) => {
    if (!opt) return;

    if (!isForceOpen) {
      onValueChange(opt, "isFromDropdown");
    } else {
      onValueChange(opt?.value, "isFromDropdown");
    }

    setSelectedOption(opt?.name || "");
    closeBottomSheet();
  };

  const sheetWidth = isTablet || isLandscape ? width * 0.55 : width;
  const sheetHeight = height * 0.72;

  const backgroundColor = isDark ? "#1B2029" : "#FFFFFF";
  const textColor = isDark ? "#FFFFFF" : ERP_COLOR_CODE.ERP_BLACK;
  const mutedColor = isDark ? "#A6ADBA" : "#778194";
  const borderColor = isDark ? "#303744" : "#E9EDF3";

  return (
    <View
      style={{
        marginBottom: isFromDashboard
          ? 2
          : Platform.OS === "android"
          ? 6
          : 8,
      }}
    >
      {/* Label */}
      <LableInfo
        isFromDashboard={isFromDashboard}
        isFromChild={isFromChild}
        item={item}
        theme={theme}
      />

      {/* Picker Input */}
      <TouchableOpacity
        activeOpacity={0.75}
        disabled={item?.disabled === "1"}
        onPress={handleOpen}
        style={[
          styles.pickerBox,
          item?.disabled === "1" && styles.disabledBox,

          isForceOpen &&
            errors?.[item?.field] && {
              borderColor: ERP_COLOR_CODE.ERP_ERROR,
            },

          isForceOpen &&
            isValidate &&
            item?.mandatory === "1" &&
            selectedOption && {
              borderColor: "green",
              borderWidth: 0.8,
            },

          isDark && {
            backgroundColor: item?.disabled === "1" ? "#222A36" : "#1B2029",
          },

          item?.background && {
            backgroundColor: item.background,
          },

          isFromDashboard && {
            paddingVertical: Platform.OS === "android" ? 4 : 6,
            borderRadius: 4,
          },

          isFromChild && {
            padding: 6,
            borderRadius: 4,
          },
        ]}
      >
        {
          isFromDashboard && <View style={{marginHorizontal : 12}}>
            <MaterialIcons
          name={getDashboardIcon(selectedOption)}
          size={24}
          color={isDark ? "#FFFFFF" : ERP_COLOR_CODE.ERP_APP_COLOR}
        />
          </View>
        }
          

        <TranslatedText
          numberOfLines={1}
          style={{
            color: isDark
              ? "#FFFFFF"
              : selectedOption
              ? ERP_COLOR_CODE.ERP_BLACK
              : ERP_COLOR_CODE.ERP_888,
            flex: 1,
          }}
          text={selectedOption || `Select ${label}`}
        />

        <MaterialIcons
          name="arrow-drop-down"
          size={24}
          color={isDark ? "#FFFFFF" : ERP_COLOR_CODE.ERP_555}
        />
      </TouchableOpacity>

      {/* Bottom Sheet */}
      <Modal
        transparent
        visible={open}
        animationType="none"
        statusBarTranslucent
        supportedOrientations={["portrait", "landscape"]}
        onRequestClose={closeBottomSheet}
      >
        <View style={{ flex: 1, justifyContent: "flex-end" }}>
          {/* Backdrop */}
          <TouchableWithoutFeedback onPress={closeBottomSheet}>
            <View
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: "rgba(0,0,0,0.55)",
              }}
            />
          </TouchableWithoutFeedback>

          {/* Sheet */}
          <Animated.View
            style={{
              position: "absolute",
              bottom: 0,
              alignSelf: "center",
              width: sheetWidth,
              height: sheetHeight,
              maxHeight: height * 0.85,
              backgroundColor,
              borderTopLeftRadius: 22,
              borderTopRightRadius: 22,
              paddingHorizontal: 16,
              paddingTop: 12,
              paddingBottom: Platform.OS === "ios" ? 24 : 12,
              transform: [{ translateY: slideAnim }],
              borderWidth: 1,
              borderColor,
              overflow: "hidden",
            }}
          >
            {/* Handle */}
            <View
              style={{
                width: 42,
                height: 5,
                borderRadius: 10,
                backgroundColor: isDark ? "#303744" : "#E9EDF3",
                alignSelf: "center",
                marginBottom: 16,
              }}
            />

            {/* Header */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 16,
              }}
            >
              <View style={{ flex: 1 }}>
                <TranslatedText
                  style={{
                    fontSize: 18,
                    fontWeight: "700",
                    color: textColor,
                  }}
                  text={`${t("text.text34")} ${label}`}
                />

                <TranslatedText
                  style={{
                    fontSize: 12,
                    color: mutedColor,
                    marginTop: 3,
                  }}
                  text="Select one option"
                />
              </View>

              <TouchableOpacity
                onPress={closeBottomSheet}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  backgroundColor: isDark ? "#222A36" : "#F5F7FB",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <MaterialIcons
                  name="close"
                  size={21}
                  color={textColor}
                />
              </TouchableOpacity>
            </View>

            {/* Search */}
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: isDark ? "#222A36" : "#F5F7FB",
                borderRadius: 10,
                paddingHorizontal: 12,
                height: 46,
                marginBottom: 14,
                borderWidth: 1,
                borderColor,
              }}
            >
              <MaterialIcons
                name="search"
                size={21}
                color={mutedColor}
              />

              <TextInput
                value={searchText}
                onChangeText={setSearchText}
                placeholder={`Search ${label}...`}
                placeholderTextColor={mutedColor}
                style={{
                  flex: 1,
                  marginLeft: 9,
                  paddingVertical: 0,
                  fontSize: 14,
                  color: textColor,
                }}
                autoCorrect={false}
              />

              {!!searchText && (
                <TouchableOpacity onPress={() => setSearchText("")}>
                  <MaterialIcons
                    name="cancel"
                    size={19}
                    color={mutedColor}
                  />
                </TouchableOpacity>
              )}
            </View>

            {/* Options */}
            <View style={{ flex: 1 }}>
              {loader ? (
                <FullViewLoader isShowTop={false} />
              ) : filteredOptions.length > 0 ? (
                <ScrollView
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                  bounces={false}
                >
                  {filteredOptions.map((opt: any, index: number) => {
                    const isSelected = selectedOption === opt?.name;

                    return (
                      <TouchableOpacity
                        key={`${opt?.value ?? opt?.name}-${index}`}
                        activeOpacity={0.7}
                        onPress={() => selectOption(opt)}
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          justifyContent: "space-between",
                          paddingVertical: 14,
                          paddingHorizontal: 13,
                          marginBottom: 7,
                          borderRadius: 10,
                          borderWidth: 1,
                          borderColor: isSelected
                            ? ERP_COLOR_CODE.ERP_APP_COLOR
                            : borderColor,
                          backgroundColor: isSelected
                            ? isDark
                              ? "#222A36"
                              : "#E8EDFF"
                            : isDark
                            ? "#222A36"
                            : "#FFFFFF",
                        }}
                      >
                        <View
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            flex: 1,
                            gap: 10,
                          }}
                        >
                          {isFromDashboard &&
                          (item?.title === "Branch" ||
                            item?.title === "Type") ? (
                            <MaterialIcons
                              name={getDashboardIcon(opt?.name)}
                              size={19}
                              color={
                                isSelected
                                  ? ERP_COLOR_CODE.ERP_APP_COLOR
                                  : mutedColor
                              }
                            />
                          ) : null}

                          <TranslatedText
                            numberOfLines={2}
                            style={{
                              flex: 1,
                              fontSize: 14,
                              color: isSelected
                                ? ERP_COLOR_CODE.ERP_APP_COLOR
                                : textColor,
                              fontWeight: isSelected ? "700" : "500",
                            }}
                            text={opt?.name}
                          />
                        </View>

                        {isSelected && (
                          <MaterialIcons
                            name="check-circle"
                            size={21}
                            color={ERP_COLOR_CODE.ERP_APP_COLOR}
                          />
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              ) : (
                <View
                  style={{
                    flex: 1,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <NoData isShowTop={false} />
                </View>
              )}
            </View>
          </Animated.View>
        </View>
      </Modal>

      {/* Validation Error */}
      {isForceOpen && errors?.[item?.field] && (
        <InputError error={errors[item?.field]} />
      )}
    </View>
  );
};

export default React.memo(CustomPicker);
