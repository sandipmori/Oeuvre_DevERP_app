
import React from "react";

import {
  View,
  StyleSheet,
} from "react-native";

import { TabIconProps } from "./type";

import { useAppSelector } from "../../store/hooks";

import { ERP_COLOR_CODE } from "../../utils/constants";

import MaterialIcons from "@react-native-vector-icons/material-icons";
import FontAwesome from "@react-native-vector-icons/fontawesome";

import FastImage from "react-native-fast-image";

import { useBaseLink } from "../../hooks/useBaseLink";

import { ERP_ICON } from "../../assets";

const TabIcon: React.FC<TabIconProps & { focused: boolean }> = ({
  name,
  color,
  size,
  focused,
}) => {
  const theme = useAppSelector(
    (state) => state.theme.mode
  );

  const { user } = useAppSelector(
    (state) => state?.auth
  );

  const baseLink = useBaseLink();

  const isDark = theme === "dark";

  const isProfile = name?.includes("person");

  const activeColor = ERP_COLOR_CODE.ERP_APP_COLOR;

  const iconBackground = focused
    ? isDark
      ? "#26364F"
      : "#EAF1FF"
    : "transparent";

  const renderIcon = () => {
    if (isProfile) {
      return (
        <View
          style={[
            styles.profileBorder,
            focused && {
              borderColor: activeColor,
            },
          ]}
        >
          <FastImage
            source={{
              uri: `${baseLink}/FileUpload/1/UserMaster/${user?.id}/profileimage.jpeg`,
              priority: FastImage.priority.normal,
              cache: FastImage.cacheControl.web,
            }}
            defaultSource={ERP_ICON.PROFILE1}
            style={styles.profileImage}
            resizeMode={FastImage.resizeMode.cover}
          />
        </View>
      );
    }

    if (name?.includes("fa fa-")) {
      return (
        <FontAwesome
          name={name.replace("fa fa-", "")}
          size={size}
          color={color}
        />
      );
    }

    return (
      <MaterialIcons
        name={name || "widgets"}
        size={size}
        color={color}
      />
    );
  };

  return (
    <View
      style={[
        styles.container,
       
      ]}
    >
      {renderIcon()}
      {
    
        !focused && <View style={{height: 24}}></View>
      }
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 46,
    height: 36,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },

  profileBorder: {
    width: 31,
    height: 31,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
    padding: 2,
  },

  profileImage: {
    width: 25,
    height: 25,
    borderRadius: 13,
  },
});

export default TabIcon;