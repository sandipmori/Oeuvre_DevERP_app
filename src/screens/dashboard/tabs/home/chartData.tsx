
import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  Platform,
  ScrollView,
} from "react-native";

import { useAppSelector } from "../../../../store/hooks";
import { ERP_COLOR_CODE } from "../../../../utils/constants";
import TranslatedText from "./TranslatedText";
import DashboardListSheet from "./DashboardListSheet";
import DeviceInfo from "react-native-device-info";

const PieChartSection = ({ pieChartData, navigation, t }: any) => {
  const theme = useAppSelector((state) => state?.theme.mode);
  const isDark = theme === "dark";

  const [isVisibleFullMode, setIsVisibleFullMode] = useState(false);

  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  const isTablet =
    (Platform.OS === "ios" && Platform.isPad) ||
    DeviceInfo.isTablet();

  const colors = {
    card: isDark ? "#1B2029" : "#FFFFFF",
    background: isDark ? "#222A36" : "#F5F7FB",
    border: isDark ? "#303744" : "#E9EDF3",
    text: isDark ? "#FFFFFF" : "#202938",
    secondary: isDark ? "#A6ADBA" : "#778194",
    track: isDark ? "#303744" : "#E9EDF3",
    accent: isDark ?  ERP_COLOR_CODE.ERP_APP_COLOR : ERP_COLOR_CODE.ERP_APP_COLOR,
  };

  const totalValue = useMemo(() => {
    return (pieChartData || []).reduce(
      (sum: number, item: any) =>
        sum + (Number(item.value) || 0),
      0
    );
  }, [pieChartData]);

  const chartData = useMemo(() => {
    return (pieChartData || []).map((item: any) => ({
      ...item,
      percentage:
        totalValue > 0
          ? (Number(item.value || 0) / totalValue) * 100
          : 0,
    }));
  }, [pieChartData, totalValue]);

  const cardWidth = isTablet
    ? isLandscape
      ? "23%"
      : "47.5%"
    : "47.5%";

  if (!pieChartData?.length) return null;

  const renderKpiCard = (item: any, index: number) => {
    const percentage = Math.min(item.percentage, 100);

    return (
      <View
        key={`${item.text}-${index}`}
        style={{
          width: cardWidth,
          backgroundColor: colors.background,
          borderRadius: 10,
          padding: 12,
          borderWidth: 1,
          borderColor: colors.border,
          marginBottom: 10,
          
        }}
      >
        {/* Category */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 12,
          }}
        >
          <View
            style={{
              width: 9,
              height: 9,
              borderRadius: 3,
              backgroundColor: colors.accent,
              marginRight: 7,
            }}
          />

          <TranslatedText
            text={item.text}
            numberOfLines={1}
            style={{
              flex: 1,
              fontSize: 12,
              fontWeight: "500",
              color: colors.secondary,
            }}
          />
        </View>

        {/* Value and Percentage */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-end",
            justifyContent: "space-between",
          }}
        >
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            style={{
              fontSize: 25,
              fontWeight: "700",
              color: colors.text,
            }}
          >
            {item.value}
          </Text>

          
        </View>

        {/* Progress */}
        <View
          style={{
            height: 5,
            backgroundColor: colors.track,
            borderRadius: 10,
            marginTop: 12,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              height: "100%",
              width: `${percentage}%`,
              backgroundColor: colors.accent,
              borderRadius: 10,
            }}
          />
        </View>
      </View>
    );
  };

  return (
    <TouchableOpacity
                onPress={() => navigation.navigate("Privacy Policy", { isFromChart: true })}

      style={{
        marginHorizontal: 8,
        marginVertical: 6,
        backgroundColor: colors.card,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colors.border,
        padding: 12,
        shadowColor: isDark ? "#000000" : "#202938",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: isDark ? 0.35 : 0.06,
        shadowRadius: 8,
        elevation: isDark ? 4 : 2,
      }}
    >
      {/* Header */}
    
      {/* KPI Grid */}
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          justifyContent: "space-between",
        }}
      >
        {chartData.map(renderKpiCard)}
      </View>

      {/* Footer */}
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => setIsVisibleFullMode(true)}
        style={{
          marginTop: 2,
          paddingTop: 12,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          flexDirection: "row",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Text
          style={{
            fontSize: 12,
            fontWeight: "600",
            color: colors.accent,
          }}
        >
          View All Details
        </Text>

        <Text
          style={{
            fontSize: 17,
            color: colors.accent,
            marginLeft: 5,
          }}
        >
          ›
        </Text>
      </TouchableOpacity>

      {/* Full Details Sheet */}
      <DashboardListSheet
        visible={isVisibleFullMode}
        data={pieChartData}
        onClose={() => setIsVisibleFullMode(false)}
      />
    </TouchableOpacity>
  );
};

export default PieChartSection;
