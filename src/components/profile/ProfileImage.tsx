
import React, { memo, useMemo, useState, useEffect } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from "react-native";
import FastImage from "react-native-fast-image";
import { ERP_COLOR_CODE } from "../../utils/constants";
import TranslatedText from "../../screens/dashboard/tabs/home/TranslatedText";

const ProfileImage = memo(({ userId, baseLink, userName }: any) => {
  const [loading, setLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  const [profileImageTimestamp, setProfileImageTimestamp] = useState(Date.now());

  const initials = useMemo(() => {
    const parts = (userName || "User").trim().split(/\s+/).filter(Boolean);

    return parts
      .slice(0, 2)
      .map((part: string) => part.charAt(0))
      .join("")
      .toUpperCase();
  }, [userName]);

  const profileImageUrl = useMemo(
    () =>
      `${baseLink}/FileUpload/1/UserMaster/${userId}/profileimage.jpeg?ts=${profileImageTimestamp}`,
    [baseLink, userId, profileImageTimestamp],
  );

  useEffect(() => {
    setLoading(true);
    setImageError(false);
    setProfileImageTimestamp(Date.now());
  }, [userId, baseLink]);

  if (!userId) return null;

  return (
    <View style={styles.container}>
      {/* Initials / Fallback */}
      {(loading || imageError) && (
        <View style={styles.fallback}>
          <TranslatedText
            numberOfLines={1}
            text={initials}
            style={styles.initials}
          />
        </View>
      )}

      {/* Profile Image */}
      {!imageError && (
        <FastImage
          key={profileImageUrl}
          source={{
            uri: profileImageUrl,
            priority: FastImage.priority.normal,
            cache: FastImage.cacheControl.web,
          }}
          style={styles.image}
          resizeMode={FastImage.resizeMode.cover}
          onLoad={() => {
            setLoading(false);
            setImageError(false);
          }}
          onError={() => {
            setLoading(false);
            setImageError(true);
          }}
        />
      )}

      {/* Loading */}
      {loading && !imageError && (
        <View style={styles.loader}>
          <ActivityIndicator
            size="small"
            color={ERP_COLOR_CODE.ERP_APP_COLOR}
          />
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    width: 70,
    height: 70,
    borderRadius: 35,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EEF1F5",
    borderWidth: 2,
    borderColor: ERP_COLOR_CODE.ERP_APP_COLOR,
  },

  fallback: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EEF1F5",
  },

  initials: {
    color: ERP_COLOR_CODE.ERP_APP_COLOR,
    fontSize: 25,
    fontWeight: "800",
    textAlign: "center",
  },

  image: {
    width: "100%",
    height: "100%",
    borderRadius: 35,
  },

  loader: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#EEF1F5",
  },
});

export default ProfileImage;
