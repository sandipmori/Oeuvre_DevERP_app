
import MaterialIcons from "@react-native-vector-icons/material-icons";
import React, { useMemo } from "react";

import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  useWindowDimensions,
  Platform,
} from "react-native";
import { useAppSelector } from "../../../../store/hooks";
import { ERP_COLOR_CODE } from "../../../../utils/constants";

const GroupFilterModal = ({
  visible,
  onClose,
  configData,
  data = [],
  selectedKey,
  onSelectKey,
}: any) => {
  const { height, width } = useWindowDimensions();
  const isLandscape = width > height;
  const theme = useAppSelector((state) => state?.theme.mode);
  const isDark = theme === "dark";
  const colors = {
    sheet: isDark ? "#1B2029" : "#FFFFFF",
    text: isDark ? "#FFFFFF" : "#202938",
    secondary: isDark ? "#A6ADBA" : "#778194",
    border: isDark ? "#303744" : "#E9EDF3",
    item: isDark ? "#222A36" : "#F5F7FB",
    selected: isDark ? "#263553" : "#E8EDFF",
  };

  /* ================= ALL AVAILABLE KEYS ================= */

  const availableKeys = useMemo(() => {
    if (!data?.length) {
      return [];
    }

    return Object.keys(data[0]).filter(
      (key) =>
        key !== "id" &&
        key !== "html" &&
        !key.startsWith("btn_"),
    );
  }, [data]);

  /* ================= HEADER TITLE FROM CONFIG ================= */

  const getHeaderTitle = (key: string) => {
    const config = configData?.find(
      (item: any) =>
        item?.datafield?.toLowerCase() === key?.toLowerCase(),
    );

    return (
      config?.headertext ||
      config?.fieldtitle ||
      config?.title ||
      key
    );
  };

  /* ================= RENDER ================= */

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      supportedOrientations={["portrait", "landscape"]}
      statusBarTranslucent
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(0,0,0,0.55)",
          justifyContent: "flex-end",
          alignItems: "center",
        }}
      >
        {/* BOTTOM SHEET */}

        <View
          style={{
            width: isLandscape ? "65%" : "100%",
            maxHeight: height * 0.78,
            backgroundColor: colors.sheet,
            borderWidth: 1,
            borderColor: colors.border,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            overflow: "hidden",
            paddingBottom: Platform.OS === "ios" ? 20 : 8,
          }}
        >
          {/* DRAG INDICATOR */}

          <View
            style={{
              alignItems: "center",
              paddingTop: 10,
              paddingBottom: 4,
            }}
          >
            <View
              style={{
                width: 42,
                height: 4,
                borderRadius: 10,
                backgroundColor: colors.border,
              }}
            />
          </View>

          {/* HEADER */}

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingHorizontal: 20,
              paddingTop: 12,
              paddingBottom: 16,
              borderBottomWidth: 1,
              borderBottomColor: colors.border,
            }}
          >
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "700",
                  color: colors.text,
                }}
              >
                Select Group By
              </Text>

              <Text
                style={{
                  fontSize: 12,
                  color: colors.secondary,
                  marginTop: 4,
                }}
              >
                Choose a field to group your records
              </Text>
            </View>

            <TouchableOpacity
              onPress={onClose}
              activeOpacity={0.7}
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                backgroundColor: isDark ? "#222A36" : "#F5F7FB",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <MaterialIcons
                name="close"
                size={21}
                color={colors.text}
              />
            </TouchableOpacity>
          </View>

          {/* AVAILABLE COUNT */}

          <View
            style={{
              paddingHorizontal: 20,
              paddingTop: 16,
              paddingBottom: 8,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: "700",
                color: colors.secondary,
                letterSpacing: 0.5,
              }}
            >
              AVAILABLE FIELDS
            </Text>

            <View
              style={{
                backgroundColor: isDark ? "#263553" : "#E8EDFF",
                paddingHorizontal: 9,
                paddingVertical: 4,
                borderRadius: 20,
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "700",
                  color: ERP_COLOR_CODE.ERP_APP_COLOR,
                }}
              >
                {availableKeys.length}
              </Text>
            </View>
          </View>

          {/* KEY LIST */}

          <FlatList
            data={availableKeys}
            bounces={false}
            keyExtractor={(item) => item}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 14,
              paddingTop: 4,
              paddingBottom: 16,
            }}
            renderItem={({ item, index }) => {
              const isSelected = selectedKey === item;
              const headerTitle = getHeaderTitle(item);

              return (
                <TouchableOpacity
                  activeOpacity={0.75}
                  onPress={() => {
                    // Actual field key pass hoga
                    onSelectKey(item);
                    onClose();
                  }}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    paddingHorizontal: 14,
                    paddingVertical: 14,
                    marginVertical: 4,
                    borderRadius: 12,
                    backgroundColor: isSelected ? colors.selected : colors.item,
                    borderWidth: 1,
                    borderColor: isSelected
                      ? ERP_COLOR_CODE.ERP_APP_COLOR
                      : colors.border,
                  }}
                >
                  {/* FIELD ICON */}

                  <View
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      backgroundColor: isSelected
                        ? colors.selected
                        : colors.border,
                      alignItems: "center",
                      justifyContent: "center",
                      marginRight: 12,
                    }}
                  >
                    <MaterialIcons
                      name="view-column"
                      size={19}
                      color={isSelected ? ERP_COLOR_CODE.ERP_APP_COLOR : colors.secondary}
                    />
                  </View>

                  {/* FIELD TITLE */}

                  <View style={{ flex: 1 }}>
                    <Text
                      numberOfLines={1}
                      style={{
                        fontSize: 14,
                        fontWeight: isSelected ? "700" : "500",
                        color: isSelected ? ERP_COLOR_CODE.ERP_APP_COLOR : colors.text,
                      }}
                    >
                      {headerTitle}
                    </Text>

                    <Text
                      numberOfLines={1}
                      style={{
                        fontSize: 11,
                        color: colors.secondary,
                        marginTop: 3,
                      }}
                    >
                      {item}
                    </Text>
                  </View>

                  {/* SELECTED INDICATOR */}

                  {isSelected ? (
                    <View
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: 13,
                        backgroundColor: ERP_COLOR_CODE.ERP_APP_COLOR,
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <MaterialIcons
                        name="check"
                        size={17}
                        color="#FFFFFF"
                      />
                    </View>
                  ) : (
                    <MaterialIcons
                      name="chevron-right"
                      size={22}
                      color={colors.secondary}
                    />
                  )}
                </TouchableOpacity>
              );
            }}
            ListEmptyComponent={
              <View
                style={{
                  alignItems: "center",
                  justifyContent: "center",
                  paddingVertical: 45,
                }}
              >
                <MaterialIcons
                  name="filter-list-off"
                  size={42}
                  color={colors.secondary}
                />

                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: "600",
                    color: colors.secondary,
                    marginTop: 12,
                  }}
                >
                  No fields available
                </Text>

                <Text
                  style={{
                    fontSize: 12,
                    color: colors.secondary,
                    marginTop: 4,
                  }}
                >
                  No group-by fields found
                </Text>
              </View>
            }
          />
        </View>
      </View>
    </Modal>
  );
};

export default GroupFilterModal;
