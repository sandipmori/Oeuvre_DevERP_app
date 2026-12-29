
import React, { useRef, useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  BackHandler,
  Modal,
  useWindowDimensions,
  Platform,
  Linking,
} from "react-native";

import { Camera, useCameraDevice } from "react-native-vision-camera";
import RNFS from "react-native-fs";
import MaterialIcons from "@react-native-vector-icons/material-icons";
import { ERP_COLOR_CODE } from "../../../../utils/constants";
import LableInfo from "./LableInfo";
import DeviceInfo from "react-native-device-info";

const MAX_DURATION_MS = 20000;
const MAX_SIZE_MB = 25;

interface VideoRecorderProps {
  item: any;
  handleAttachment: (attachment: string, field: string) => void;
  theme?: any;
  baseLink: string;
  infoData: any;
}

export default function VideoRecorder({
  item,
  handleAttachment,
  theme,
  baseLink,
  infoData,
}: VideoRecorderProps) {
  const cameraRef = useRef<Camera>(null);
  const device = useCameraDevice("back");

  const { height, width } = useWindowDimensions();
  const isLandscape = width > height;

  const isIpad =
    (Platform.OS === "ios" && Platform.isPad) ||
    DeviceInfo.isTablet() ||
    Platform.isTV;

  const [showCamera, setShowCamera] = useState(false);
  const [permissionsGranted, setPermissionsGranted] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const [recordTime, setRecordTime] = useState(0);

  const [existingFile, setExistingFile] = useState(false);
  const [checkingFile, setCheckingFile] = useState(true);

  const recordingRef = useRef(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // -------------------------------------------------
  // EXISTING SERVER VIDEO URL
  // -------------------------------------------------

  const base = `${baseLink}fileupload/1/${infoData?.tableName}/${infoData?.id}/${item?.text}`;

  // -------------------------------------------------
  // CHECK EXISTING SERVER VIDEO
  // -------------------------------------------------

  useEffect(() => {
    let isMounted = true;

    const checkExistingFile = async () => {
      try {
        setCheckingFile(true);

        if (!infoData?.id || !item?.text) {
          if (isMounted) setExistingFile(false);
          return;
        }

        const response = await fetch(base, {
          method: "HEAD",
        });

        if (isMounted) {
          setExistingFile(response.ok);
        }
      } catch (error) {
        if (isMounted) {
          setExistingFile(false);
        }
      } finally {
        if (isMounted) {
          setCheckingFile(false);
        }
      }
    };

    checkExistingFile();

    return () => {
      isMounted = false;
    };
  }, [base]);

  // -------------------------------------------------
  // OPEN EXISTING VIDEO
  // -------------------------------------------------

  const openExistingFile = async () => {
    try {
      await Linking.openURL(base);
    } catch (error) {
      Alert.alert("Error", "Unable to open video file.");
    }
  };

  // -------------------------------------------------
  // TIMER CLEANUP
  // -------------------------------------------------

  const clearRecordingTimer = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  // -------------------------------------------------
  // HARDWARE BACK
  // -------------------------------------------------

  useEffect(() => {
    if (!showCamera) return;

    const handler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        if (recordingRef.current) {
          stopRecording();
        } else {
          setShowCamera(false);
        }

        return true;
      }
    );

    return () => handler.remove();
  }, [showCamera]);

  // -------------------------------------------------
  // TIMER
  // -------------------------------------------------

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;

    if (isRecording) {
      interval = setInterval(() => {
        setRecordTime((time) => time + 1);
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRecording]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");

    const remainingSeconds = (seconds % 60)
      .toString()
      .padStart(2, "0");

    return `${minutes}:${remainingSeconds}`;
  };

  // -------------------------------------------------
  // PERMISSIONS
  // -------------------------------------------------

  const requestPermissions = async () => {
    try {
      const cameraPermission = await Camera.requestCameraPermission();
      const microphonePermission =
        await Camera.requestMicrophonePermission();

      const granted =
        (cameraPermission === "authorized" ||
          cameraPermission === "granted") &&
        (microphonePermission === "authorized" ||
          microphonePermission === "granted");

      if (granted) {
        setPermissionsGranted(true);
        setShowCamera(true);
      } else {
        Alert.alert(
          "Permissions Required",
          "Camera and microphone permissions are required."
        );
      }
    } catch (error) {
      Alert.alert("Error", "Unable to request camera permissions.");
    }
  };

  // -------------------------------------------------
  // FILE SIZE VALIDATION
  // -------------------------------------------------

  const checkFileSize = async (path: string) => {
    const stat = await RNFS.stat(path);
    const sizeMB = Number(stat.size) / (1024 * 1024);

    return sizeMB <= MAX_SIZE_MB;
  };

  // -------------------------------------------------
  // RECORDING FINISHED
  // -------------------------------------------------

  const handleRecordingFinished = async (video: { path: string }) => {
    setIsRecording(false);
    recordingRef.current = false;
    setLoading(true);
    clearRecordingTimer();

    try {
      const valid = await checkFileSize(video.path);

      if (!valid) {
        Alert.alert("Warning", "Video exceeds 25 MB!");
        return;
      }

      const base64 = await RNFS.readFile(video.path, "base64");

      const extension =
        video.path.split(".").pop()?.toLowerCase() || "mp4";

      const mimeType =
        extension === "mov" ? "video/quicktime" : "video/mp4";

      const attachment =
        `${item.field}.${extension};data:${mimeType};base64,${base64}`;

        console.log("base64", base64)
      handleAttachment(attachment, item.field);

      Alert.alert("Video Saved", "Video recorded successfully!");
    } catch (error) {
      console.error("Video save error:", error);
      Alert.alert("Error", "Unable to save the video recording.");
    } finally {
      setLoading(false);
      setShowCamera(false);
    }
  };

  // -------------------------------------------------
  // START RECORDING
  // -------------------------------------------------

  const startRecording = async () => {
    if (!cameraRef.current || recordingRef.current || loading) return;

    try {
      setRecordTime(0);
      recordingRef.current = true;
      setIsRecording(true);

      await cameraRef.current.startRecording({
        flash: "off",

        onRecordingFinished: handleRecordingFinished,

        onRecordingError: (error) => {
          console.error("Video recording error:", error);

          recordingRef.current = false;
          setIsRecording(false);
          clearRecordingTimer();

          Alert.alert("Error", "Video recording failed.");
        },
      });

      timeoutRef.current = setTimeout(() => {
        if (recordingRef.current) {
          stopRecording();
        }
      }, MAX_DURATION_MS);
    } catch (error) {
      recordingRef.current = false;
      setIsRecording(false);
      clearRecordingTimer();

      console.error("Unable to start video recording:", error);
      Alert.alert("Error", "Unable to start video recording.");
    }
  };

  // -------------------------------------------------
  // STOP RECORDING
  // -------------------------------------------------

  const stopRecording = async () => {
    if (!recordingRef.current || !cameraRef.current) return;

    clearRecordingTimer();

    try {
      await cameraRef.current.stopRecording();
    } catch (error) {
      console.error("Unable to stop video recording:", error);
      recordingRef.current = false;
      setIsRecording(false);
    }
  };

  // -------------------------------------------------
  // CLEANUP
  // -------------------------------------------------

  useEffect(() => {
    return () => {
      clearRecordingTimer();

      if (recordingRef.current && cameraRef.current) {
        cameraRef.current.stopRecording().catch(() => {});
      }
    };
  }, [clearRecordingTimer]);

  // -------------------------------------------------
  // INITIAL VIDEO PREVIEW
  // -------------------------------------------------

  if (!showCamera) {
    return (
      <View>
        <LableInfo item={item} theme={theme} />

        {checkingFile ? (
          <View style={styles.checkingContainer}>
            <ActivityIndicator
              size="small"
              color={ERP_COLOR_CODE.ERP_APP_COLOR}
            />
          </View>
        ) : existingFile ? (
          <View
            style={[
              styles.fileItem,
              theme === "dark" && {
                backgroundColor: "#202938",
              },
            ]}
          >
            <TouchableOpacity
              style={styles.fileLeft}
              activeOpacity={0.7}
              onPress={openExistingFile}
            >
              <View style={styles.iconBox}>
                <MaterialIcons
                  name="video-file"
                  size={24}
                  color="#4c6ef5"
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text
                  numberOfLines={1}
                  style={[
                    styles.fileName,
                    theme === "dark" && {
                      color: "#FFFFFF",
                    },
                  ]}
                >
                  {item?.text}
                </Text>

                <Text style={styles.fileMeta}>
                  Tap to play existing video
                </Text>
              </View>

              <MaterialIcons
                name="play-circle-outline"
                size={26}
                color="#4c6ef5"
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={requestPermissions}
              style={styles.editBtn}
              activeOpacity={0.7}
            >
              <MaterialIcons
                name="edit"
                size={22}
                color="#4c6ef5"
              />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={[
              styles.squareCard,
              {
                width: !isLandscape && isIpad ? "50%" : "100%",
                borderColor:
                  theme === "dark"
                    ? "#FFFFFF"
                    : ERP_COLOR_CODE.ERP_APP_COLOR,
                backgroundColor:
                  theme === "dark" ? "#1B2029" : "#F5F7FB",
              },
            ]}
            onPress={requestPermissions}
            activeOpacity={0.7}
          >
            <MaterialIcons
              name="videocam"
              size={40}
              color={ERP_COLOR_CODE.ERP_APP_COLOR}
            />

            <Text
              style={[
                styles.squareCardText,
                {
                  color:
                    theme === "dark" ? "#FFFFFF" : "#202938",
                },
              ]}
            >
              Tap to record {item?.title}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  // -------------------------------------------------
  // CAMERA MODAL
  // -------------------------------------------------

  return (
    <Modal
      visible={showCamera}
      animationType="slide"
      presentationStyle="fullScreen"
      supportedOrientations={["portrait", "landscape"]}
      onRequestClose={() => {
        if (recordingRef.current) {
          stopRecording();
        } else {
          setShowCamera(false);
        }
      }}
    >
      <SafeAreaView style={styles.fullScreen}>
        {!permissionsGranted || !device ? (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color="#FFFFFF" />
            <Text style={{ color: "#FFFFFF", marginTop: 10 }}>
              Loading camera...
            </Text>
          </View>
        ) : (
          <>
            <Camera
              ref={cameraRef}
              style={StyleSheet.absoluteFill}
              device={device}
              isActive={true}
              video={true}
              audio={true}
            />

            {isRecording && (
              <View style={styles.timerContainer}>
                <View style={styles.redDot} />
                <Text style={styles.timerText}>
                  {formatTime(recordTime)}
                </Text>
              </View>
            )}

            <View style={styles.header}>
              <Text style={styles.headerTitle}>Record Video</Text>

              <TouchableOpacity
                style={styles.closeBtn}
                disabled={loading}
                onPress={() => {
                  if (recordingRef.current) {
                    stopRecording();
                  } else {
                    setShowCamera(false);
                  }
                }}
              >
                <MaterialIcons
                  name="close"
                  size={28}
                  color="#FFFFFF"
                />
              </TouchableOpacity>
            </View>

            <View style={styles.bottomPanel}>
              {loading ? (
                <>
                  <ActivityIndicator size="large" color="#FFFFFF" />
                  <Text style={styles.bottomText}>
                    Saving video...
                  </Text>
                </>
              ) : isRecording ? (
                <TouchableOpacity
                  style={styles.stopBtn}
                  onPress={stopRecording}
                >
                  <MaterialIcons
                    name="stop"
                    size={32}
                    color="#FFFFFF"
                  />
                  <Text style={styles.bottomText}>Stop Recording</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={styles.recordBtn}
                  onPress={startRecording}
                >
                  <MaterialIcons
                    name="fiber-manual-record"
                    size={36}
                    color="red"
                  />
                  <Text style={styles.bottomText}>
                    Start Recording
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </>
        )}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  squareCard: {
    width: "100%",
    aspectRatio: 2.8,
    borderRadius: 10,
    borderWidth: 1.5,
    borderStyle: "dashed",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },

  squareCardText: {
    marginTop: 10,
  },

  fullScreen: {
    flex: 1,
    backgroundColor: "#101318",
  },

  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#101318",
  },

  header: {
    position: "absolute",
    top: 0,
    width: "100%",
    paddingVertical: 14,
    paddingHorizontal: 18,
    backgroundColor: "#1B2029",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    zIndex: 200,
  },

  headerTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },

  closeBtn: {
    padding: 6,
  },

  timerContainer: {
    position: "absolute",
    top: 70,
    width: "100%",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 300,
  },

  redDot: {
    width: 10,
    height: 10,
    backgroundColor: "red",
    borderRadius: 10,
    marginRight: 8,
  },

  timerText: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "600",
  },

  bottomPanel: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    paddingVertical: 22,
    alignItems: "center",
    backgroundColor: "#1B2029",
    zIndex: 200,
  },

  bottomText: {
    color: "#FFFFFF",
    marginTop: 6,
    fontSize: 16,
  },

  recordBtn: {
    alignItems: "center",
  },

  stopBtn: {
    alignItems: "center",
  },

  checkingContainer: {
    minHeight: 60,
    justifyContent: "center",
    alignItems: "center",
  },

  fileItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#f8f9fa",
    padding: 10,
    borderRadius: 12,
    marginBottom: 10,
  },

  fileLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#edf2ff",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },

  fileName: {
    fontSize: 14,
    fontWeight: "500",
    color: "#202938",
  },

  fileMeta: {
    fontSize: 11,
    color: "#778194",
    marginTop: 2,
  },

  editBtn: {
    padding: 8,
    marginLeft: 8,
  },
});
