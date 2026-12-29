
import React, { useMemo, useState } from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  useWindowDimensions,
} from "react-native";

import MaterialIcons from "@react-native-vector-icons/material-icons";
import FastImage from "react-native-fast-image";

import { useAppSelector } from "../../../../store/hooks";
import { firstLetterUpperCase } from "../../../../utils/helpers";

import ImageBottomSheetModal from "../../../../components/bottomsheet/ImageBottomSheetModal";
import { ERP_COLOR_CODE } from "../../../../utils/constants";

type Props = {
  baseLink: string;
  user: any;
  onEditPress: () => void;
  isWideLayout?: boolean;
};

const ProfileSection = ({
  baseLink,
  user,
  onEditPress,
  isWideLayout = false,
}: Props) => {
  const theme = useAppSelector(
    (state) => state.theme.mode
  );

  const isDark = theme === "dark";

  const { width } = useWindowDimensions();

  const [showModal, setShowModal] = useState(false);

  const avatar = useMemo(() => {
    if (!user?.id) return "";

    const version =
      user?.profileImageUpdatedAt ||
      user?.updatedAt ||
      user?.id;

    return `${baseLink}/FileUpload/1/UserMaster/${user.id}/profileimage.jpeg?ts=${version}`;
  }, [
    baseLink,
    user?.id,
    user?.profileImageUpdatedAt,
    user?.updatedAt,
  ]);

  if (!user) return null;

  const infoItems = [
    {
      label: "Email",
      value: user?.emailid || "-",
      icon: "email",
      color: "#6366F1",
    },
    {
      label: "Mobile",
      value: user?.mobileno || "-",
      icon: "phone",
      color: "#16A34A",
    },
     
  ];

  return (
    <>
      <View style={styles.wrapper}>
        {/* Profile Card */}

        <View
          style={[
            styles.profileCard,
            isDark && styles.darkProfileCard,
          ]}
        >
          {/* Header Background */}

          <View
            style={[
              styles.headerBackground,
              {
                backgroundColor: isDark
                  ? "#1B2029"
                  : ERP_COLOR_CODE.ERP_APP_COLOR,
              },
            ]}
          >
            <View style={styles.headerLabel}>
              <MaterialIcons
                name="account-circle"
                size={16}
                color="#FFFFFF"
              />

              <Text style={styles.headerLabelText}>
                MY PROFILE
              </Text>
            </View>
          </View>

          {/* Avatar */}

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.avatarWrapper}
            onPress={() => setShowModal(true)}
          >
            <FastImage
              source={{
                uri: avatar,
                priority: FastImage.priority.normal,
                cache: FastImage.cacheControl.immutable,
              }}
              style={styles.avatar}
              resizeMode={FastImage.resizeMode.cover}
            />
          </TouchableOpacity>

          {/* Edit Button */}

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={onEditPress}
            style={[
              styles.editButton,
              isDark && styles.darkEditButton,
            ]}
          >
            <MaterialIcons
              name="edit"
              size={18}
              color="#FFFFFF"
            />
            <Text style={styles.editButtonText}>
              Edit
            </Text>
          </TouchableOpacity>

          {/* Profile Information */}

          <View style={styles.profileInfo}>
            <Text
              numberOfLines={2}
              style={[
                styles.name,
                isDark && styles.darkText,
              ]}
            >
              {firstLetterUpperCase(
                user?.name || "User"
              )} - {user?.rolename || "Role"}
            </Text>

            <Text
              numberOfLines={2}
              style={styles.company}
            >
              {user?.companyName || "Company"}
            </Text>
          </View>

          <View
            style={[
              styles.profileDivider,
              isDark && styles.darkDivider,
            ]}
          />

          {/* Contact Information */}

          <View
            style={[
              styles.infoList,
              isWideLayout &&
                width >= 1100 &&
                styles.wideInfoList,
            ]}
          >
            {infoItems.map((item) => (
              <View
                key={item.label}
                style={[
                  styles.infoCard,
                  isDark && styles.darkInfoCard,
                ]}
              >
                <View
                  style={[
                    styles.infoIcon,
                    {
                      backgroundColor: `${item.color}18`,
                    },
                  ]}
                >
                  <MaterialIcons
                    name={item.icon as any}
                    size={19}
                    color={item.color}
                  />
                </View>

                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>
                    {item.label}
                  </Text>

                  <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    style={[
                      styles.infoValue,
                      isDark && styles.darkText,
                    ]}
                  >
                    {item.value}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* Image Preview */}

      <ImageBottomSheetModal
        visible={showModal}
        onClose={() => setShowModal(false)}
        imageUrl={avatar}
      />
    </>
  );
};

export default ProfileSection;

// ----------------------------------
// Styles
// ----------------------------------

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
  },

  profileCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E9EDF3",

    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: {
          width: 0,
          height: 3,
        },
        shadowOpacity: 0.07,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },

  darkProfileCard: {
    backgroundColor: "#1B2029",
    borderColor: "#303744",
  },

  headerBackground: {
    height: 90,
    paddingHorizontal: 16,
    paddingTop: 14,
  },

  headerLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  headerLabelText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 1,
  },

  avatarWrapper: {
    position: "absolute",
    top: 43,
    left: 18,
    width: 88,
    height: 88,
    borderRadius: 12,
    padding: 3,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    zIndex: 2,
  },

  avatar: {
    width: "100%",
    height: "100%",
    borderRadius: 9,
    backgroundColor: "#F1F5F9",
  },

  editButton: {
    position: "absolute",
    top: 16,
    right: 15,
    height: 34,
    paddingHorizontal: 11,
    borderRadius: 7,
    backgroundColor: "rgba(255,255,255,0.20)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.55)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    zIndex: 2,
  },

  darkEditButton: {
    backgroundColor: "#222A36",
    borderColor: "#303744",
  },

  editButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FFFFFF",
  },

  profileInfo: {
    paddingTop: 47,
    paddingHorizontal: 17,
    paddingBottom: 15,
  },

  name: {
    fontSize: 19,
    fontWeight: "700",
    color: "#172033",
    letterSpacing: 0.1,
  },

  company: {
    fontSize: 13,
    color: "#7A8494",
    marginTop: 5,
    fontWeight: "500",
  },

  profileDivider: {
    height: 1,
    backgroundColor: "#E9EDF3",
    marginHorizontal: 16,
  },

  darkDivider: {
    backgroundColor: "#303744",
  },

  infoList: {
    padding: 12,
    gap: 9,
  },

  wideInfoList: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 9,
    borderWidth: 1,
    borderColor: "#E9EDF3",
    paddingHorizontal: 11,
    paddingVertical: 10,
    gap: 10,
    minHeight: 54,
  },

  darkInfoCard: {
    backgroundColor: "#1B2029",
    borderColor: "#303744",
  },

  infoIcon: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },

  infoContent: {
    flex: 1,
    minWidth: 0,
  },

  infoLabel: {
    fontSize: 10,
    fontWeight: "500",
    color: "#8993A2",
    marginBottom: 3,
  },

  infoValue: {
    fontSize: 12,
    fontWeight: "600",
    color: "#263244",
  },

  darkText: {
    color: "#FFFFFF",
  },
});
