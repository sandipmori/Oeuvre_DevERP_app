
import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  ActivityIndicator,
  Alert,
  BackHandler,
  Modal,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
  Linking,
} from "react-native";

import MaterialIcons from "@react-native-vector-icons/material-icons";
import DeviceInfo from "react-native-device-info";

import {
  addSpeechEndListener,
  addSpeechErrorListener,
  addSpeechResultListener,
  isAvailable,
  requestPermissions,
  start,
  stop,
  type SpeechError,
} from "@dbkable/react-native-speech-to-text";


import { ERP_COLOR_CODE } from "../../../../utils/constants";
import { getCurrentLanguage } from "../../../../i18n";
import LableInfo from "./LableInfo";

const MAX_DURATION_MS = 60000;

const getSpeechLocale = () => {
  switch (getCurrentLanguage().split("-")[0]) {
    case "hi":
      return "hi-IN";
    case "gu":
      return "gu-IN";
    default:
      return "en-US";
  }
};

interface VoiceRecorderProps {
  item: any;
  transcriptionField: string;
  transcriptValue?: unknown;
  handleAttachment: (attachment: string, field: string) => void;
  theme?: any;
  baseLink: string;
  infoData: any;
}

export default function VoiceRecorder({
  item,
  transcriptionField,
  transcriptValue,
  handleAttachment,
  theme,
  baseLink,
  infoData,
}: VoiceRecorderProps) {
  const { height, width } = useWindowDimensions();
  const isLandscape = width > height;

  const isIpad =
    (Platform.OS === "ios" && Platform.isPad) ||
    DeviceInfo.isTablet() ||
    Platform.isTV;

  const [showRecorder, setShowRecorder] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const [recordTime, setRecordTime] = useState(0);
  const [transcript, setTranscript] = useState("");

  const [existingFile, setExistingFile] = useState(false);
  const [checkingFile, setCheckingFile] = useState(true);

  const hasTranscript = Boolean(transcriptValue);

  // --------------------------------------------------
  // RECORDING STATES
  // --------------------------------------------------

  const recordingRef = useRef(false);
  const finishingRef = useRef(false);

  const iosFinalizingRef = useRef(false);
  const androidFinalizingRef = useRef(false);
  const androidFinalizedRef = useRef(false);


  // --------------------------------------------------
  // TRANSCRIPT
  // --------------------------------------------------

  const transcriptRef = useRef("");
  const speechEndResolveRef = useRef<(() => void) | null>(null);

  // --------------------------------------------------
  // TIMERS
  // --------------------------------------------------

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(
    null
  );

  const recordingStartedAtRef = useRef<number | null>(null);

  const base =
    `${baseLink}fileupload/1/${infoData?.tableName}/${infoData?.id}/${item?.text}`;

  // --------------------------------------------------
  // TIMER CLEANUP
  // --------------------------------------------------


  const clearRecordingTimers = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    recordingStartedAtRef.current = null;
  }, []);

  // --------------------------------------------------
  // TRANSCRIPT SAVE
  // --------------------------------------------------

  const saveTranscript = useCallback(() => {
    const recognizedText = transcriptRef.current.trim();

    recordingRef.current = false;
    finishingRef.current = false;

    setIsRecording(false);
    setLoading(false);

    if (!recognizedText) {
      Alert.alert(
        "No Speech Detected",
        "No words were recognized. Try again."
      );

      return;
    }

    handleAttachment(recognizedText, transcriptionField);

    setTranscript(recognizedText);

    Alert.alert(
      "Text Saved",
      "Recognized text has been saved."
    );

    setShowRecorder(false);
  }, [handleAttachment, transcriptionField]);

  const saveTranscriptRef = useRef(saveTranscript);

  useEffect(() => {
    saveTranscriptRef.current = saveTranscript;
  }, [saveTranscript]);

  // --------------------------------------------------
  // EXISTING SERVER AUDIO CHECK
  // --------------------------------------------------

  useEffect(() => {
    let mounted = true;

    const checkExistingFile = async () => {
      try {
        const response = await fetch(base, {
          method: "HEAD",
        });

        if (mounted) {
          setExistingFile(response.ok);
        }
      } catch {
        if (mounted) {
          setExistingFile(false);
        }
      } finally {
        if (mounted) {
          setCheckingFile(false);
        }
      }
    };

    checkExistingFile();

    return () => {
      mounted = false;
    };
  }, [base]);

  const openExistingFile = async () => {
    try {
      await Linking.openURL(base);
    } catch {
      Alert.alert("Error", "Unable to open audio file");
    }
  };

  // --------------------------------------------------
  // CLOSE RECORDER
  // --------------------------------------------------

  const closeRecorder = useCallback(() => {
    if (recordingRef.current || finishingRef.current) {
      return;
    }

    setShowRecorder(false);
  }, []);

  // --------------------------------------------------
  // IOS FINALIZE
  // --------------------------------------------------

  const finishIOSRecording = useCallback(
    async (stopSpeechRecognition = true) => {
      if (iosFinalizingRef.current) {
        return;
      }

      iosFinalizingRef.current = true;
      finishingRef.current = true;
      recordingRef.current = false;

      clearRecordingTimers();
      setIsRecording(false);
      setLoading(true);

      try {
        if (stopSpeechRecognition) {
          try {
            await stop();
          } catch (error) {
            console.log("iOS speech stop:", error);
          }
        }

        saveTranscriptRef.current();
      } catch (error) {
        console.error("iOS speech finalization:", error);
        recordingRef.current = false;
        finishingRef.current = false;
        setIsRecording(false);
        setLoading(false);
        Alert.alert("Error", "Unable to finish speech recognition.");
      } finally {
        iosFinalizingRef.current = false;
      }
    },
    [clearRecordingTimers]
  );

  // --------------------------------------------------
  // ANDROID FINALIZE
  // --------------------------------------------------

  const finishAndroidRecording = useCallback(async () => {
    if (androidFinalizingRef.current || androidFinalizedRef.current) {
      return;
    }

    androidFinalizingRef.current = true;
    androidFinalizedRef.current = true;
    recordingRef.current = false;
    finishingRef.current = true;

    clearRecordingTimers();
    setIsRecording(false);
    setLoading(true);

    try {
      // dbkable emits the final transcript before recognition END.
      saveTranscriptRef.current();
    } catch (error) {
      console.error("[ANDROID] Speech finalization error:", error);
      recordingRef.current = false;
      finishingRef.current = false;
      setIsRecording(false);
      setLoading(false);
      Alert.alert("Speech Error", "Unable to save recognized text.");
    } finally {
      androidFinalizingRef.current = false;
    }
  }, [clearRecordingTimers]);

  const finishAndroidRecordingRef = useRef(
    finishAndroidRecording
  );

  useEffect(() => {
    finishAndroidRecordingRef.current =
      finishAndroidRecording;
  }, [finishAndroidRecording]);

  // --------------------------------------------------
  // STOP RECORDING
  // --------------------------------------------------

  const stopRecording = useCallback(async () => {
    if (
      (!recordingRef.current && !finishingRef.current) ||
      finishingRef.current
    ) {
      return;
    }

    recordingRef.current = false;
    finishingRef.current = true;

    setIsRecording(false);
    setLoading(true);

    clearRecordingTimers();

    if (Platform.OS === "ios") {
      await finishIOSRecording(true);
      return;
    }

    // Android: dbkable emits the final transcript before END.
    // Wait briefly for END; the fallback prevents a stuck saving state
    // if a device speech service does not deliver the END event.
    let resolveEnd!: () => void;
    const endEvent = new Promise<void>((resolve) => {
      resolveEnd = resolve;
      speechEndResolveRef.current = resolve;
    });

    try {
      await stop();
      await Promise.race([
        endEvent,
        new Promise<void>((resolve) => setTimeout(resolve, 1200)),
      ]);
    } catch (error) {
      console.error("Android speech stop:", error);
    } finally {
      speechEndResolveRef.current = null;
      resolveEnd?.();
      finishAndroidRecordingRef.current();
    }
  }, [
    clearRecordingTimers,
    finishIOSRecording,
  ]);

  // --------------------------------------------------
  // START RECORDING
  // --------------------------------------------------

  const startRecording = useCallback(async () => {
    if (recordingRef.current || loading) {
      return;
    }

    try {
      let available = false;
      let hasPermission = false;

      available = await isAvailable();

      if (available) {
        hasPermission = await requestPermissions({
          title: "Microphone Permission",
          message: "Microphone access is required for audio recording and speech recognition.",
          buttonNegative: "Cancel",
          buttonPositive: "OK",
        });
      }

      if (!available) {
        Alert.alert(
          "Unavailable",
          "Speech recognition is not available."
        );

        return;
      }

      if (!hasPermission) {
        Alert.alert(
          "Permission Required",
          "Microphone permission required."
        );

        return;
      }

      // Reset previous recording data.
      transcriptRef.current = "";

      iosFinalizingRef.current = false;
      androidFinalizingRef.current = false;
      androidFinalizedRef.current = false;


      setTranscript("");
      setRecordTime(0);

      clearRecordingTimers();

      recordingRef.current = true;
      finishingRef.current = false;

      setIsRecording(true);

      // Speech-to-text only on both platforms. No audio file/Base64 recording.
      await start({
        language: getSpeechLocale(),
        ...(Platform.OS === "android" ? { continuous: true } : {}),
      });

      if (!recordingRef.current) {
        return;
      }

      recordingStartedAtRef.current = Date.now();

      intervalRef.current = setInterval(() => {
        const startedAt = recordingStartedAtRef.current;

        if (startedAt !== null) {
          setRecordTime(
            Math.floor((Date.now() - startedAt) / 1000)
          );
        }
      }, 250);

      timeoutRef.current = setTimeout(() => {
        void stopRecording();
      }, MAX_DURATION_MS);
    } catch (error: any) {
      console.error("Unable to start recording:", error);

      recordingRef.current = false;
      finishingRef.current = false;

      clearRecordingTimers();

      setIsRecording(false);
      setLoading(false);

      try {
        await stop();
      } catch (stopError) {
        console.error("Speech cleanup:", stopError);
      }

      Alert.alert(
        "Error",
        error?.message ||
          "Unable to start speech recognition."
      );
    }
  }, [
    loading,
    clearRecordingTimers,
    stopRecording,
  ]);

  // --------------------------------------------------
  // SPEECH LISTENERS
  // --------------------------------------------------

  useEffect(() => {
    if (Platform.OS === "ios") {
      const resultListener = addSpeechResultListener(
        (result) => {
          if (
            !recordingRef.current &&
            !finishingRef.current
          ) {
            return;
          }

          transcriptRef.current = result.transcript;

          setTranscript(result.transcript);
        }
      );

      const errorListener = addSpeechErrorListener(
        (error: SpeechError) => {
          if (
            !recordingRef.current ||
            finishingRef.current
          ) {
            return;
          }

          console.error("iOS speech error:", error);

          // End the speech-recognition session after the error.
          void finishIOSRecording(false);

          Alert.alert(
            "Speech Recognition Error",
            error.message
          );
        }
      );

      const endListener = addSpeechEndListener(() => {
        // iOS speech recognition can end independently.
        // Keep native audio recording active until manual
        // Stop or the 60-second timeout.
        console.log("iOS speech recognition ended.");
      });

      return () => {
        resultListener.remove();
        errorListener.remove();
        endListener.remove();

        clearRecordingTimers();

        if (recordingRef.current) {
          recordingRef.current = false;

          void (async () => {
            try {
              await stop();
            } catch (error) {
              console.error(error);
            }

          })();
        }
      };
    }

    // ------------------------------------------------
    // ANDROID LISTENERS (dbkable)
    // ------------------------------------------------

    const resultListener = addSpeechResultListener((result) => {
      if (!recordingRef.current && !finishingRef.current) {
        return;
      }

      const recognizedText = result.transcript || "";
      if (recognizedText.trim()) {
        // dbkable returns the complete transcript so far; replace it.
        transcriptRef.current = recognizedText;
        setTranscript(recognizedText);
      }

      console.log("[ANDROID][STT] isFinal:", result.isFinal);
    });

    const errorListener = addSpeechErrorListener((error: SpeechError) => {
      console.error("[ANDROID][STT] Speech recognition error:", error);
      // Keep the error visible in logs; the user can retry recognition.
    });

    const endListener = addSpeechEndListener(() => {
      console.log("[ANDROID][STT] Recognition ended.");
      speechEndResolveRef.current?.();

      // An END while the user is still recording can be an automatic
      // recognizer session boundary. Only finalize after explicit Stop.
      if (finishingRef.current) {
        finishAndroidRecordingRef.current();
      }
    });

    return () => {
      resultListener.remove();
      errorListener.remove();
      endListener.remove();

      clearRecordingTimers();

      if (recordingRef.current || finishingRef.current) {
        recordingRef.current = false;
        finishingRef.current = false;

        void (async () => {
          try {
            await stop();
          } catch (error) {
            console.error("Android speech cleanup:", error);
          }

        })();
      }
    };
  }, [
    clearRecordingTimers,
    finishIOSRecording,
  ]);

  // --------------------------------------------------
  // BACK BUTTON
  // --------------------------------------------------

  useEffect(() => {
    if (!showRecorder) {
      return;
    }

    const handler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        if (recordingRef.current) {
          void stopRecording();
        } else if (!finishingRef.current) {
          closeRecorder();
        }

        return true;
      }
    );

    return () => handler.remove();
  }, [
    closeRecorder,
    showRecorder,
    stopRecording,
  ]);

  // --------------------------------------------------
  // TIMER FORMAT
  // --------------------------------------------------

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");

    const remainingSeconds = (seconds % 60)
      .toString()
      .padStart(2, "0");

    return `${minutes}:${remainingSeconds}`;
  };

  // --------------------------------------------------
  // MAIN UI
  // --------------------------------------------------

  if (!showRecorder) {
    return (
      <View>
        <LableInfo item={item} theme={theme} />

        {!checkingFile && existingFile && (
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
                  name="audio-file"
                  size={22}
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
                  Tap to play existing audio
                </Text>
              </View>

              <MaterialIcons
                name="play-circle-outline"
                size={25}
                color="#4c6ef5"
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setShowRecorder(true)}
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
        )}

        {!checkingFile && !existingFile && (
          <TouchableOpacity
            style={[
              styles.squareCard,
              {
                width:
                  !isLandscape && isIpad
                    ? "50%"
                    : "100%",

                borderColor:
                  theme === "dark"
                    ? "#FFFFFF"
                    : hasTranscript
                      ? "#4caf50"
                      : ERP_COLOR_CODE.ERP_APP_COLOR,

                backgroundColor: "#F5F7FB",
              },
            ]}
            onPress={() => setShowRecorder(true)}
          >
            <MaterialIcons
              name={
                hasTranscript
                  ? "check-circle"
                  : "mic"
              }
              size={40}
              color={
                hasTranscript
                  ? "#4caf50"
                  : ERP_COLOR_CODE.ERP_APP_COLOR
              }
            />

            <Text
              style={[
                styles.squareCardText,
                {
                  color:
                    theme === "dark"
                      ? "#FFFFFF"
                      : "#202938",
                },
              ]}
            >
              {hasTranscript
                ? "Voice text saved"
                : `Tap to speak ${item?.title}`}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  return (
    <Modal
      visible={showRecorder}
      animationType="slide"
      presentationStyle="fullScreen"
      supportedOrientations={[
        "portrait",
        "landscape",
      ]}
      onRequestClose={() => {
        if (recordingRef.current) {
          void stopRecording();
        } else if (!finishingRef.current) {
          closeRecorder();
        }
      }}
    >
      <SafeAreaView style={styles.fullScreen}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>
            Speech to text
          </Text>

          <TouchableOpacity
            style={styles.closeBtn}
            onPress={() => {
              if (recordingRef.current) {
                void stopRecording();
              } else if (!finishingRef.current) {
                closeRecorder();
              }
            }}
            disabled={loading}
          >
            <MaterialIcons
              name="close"
              size={28}
              color="#FFFFFF"
            />
          </TouchableOpacity>
        </View>

        <View style={styles.center}>
          <MaterialIcons
            name={
              isRecording
                ? "graphic-eq"
                : "mic-none"
            }
            size={72}
            color={isRecording ? "red" : "#FFFFFF"}
          />

          {isRecording && (
            <View style={styles.timerContainer}>
              <View style={styles.redDot} />

              <Text style={styles.timerText}>
                {formatTime(recordTime)}
              </Text>
            </View>
          )}

          {transcript ? (
            <Text style={styles.transcriptText}>
              {transcript}
            </Text>
          ) : null}
        </View>

        <View style={styles.bottomPanel}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator
                size="large"
                color="#FFFFFF"
              />

              <Text style={styles.bottomText}>
                Saving audio and text...
              </Text>
            </View>
          ) : isRecording ? (
            <TouchableOpacity
              style={styles.stopBtn}
              onPress={() => void stopRecording()}
            >
              <MaterialIcons
                name="stop"
                size={32}
                color="#FFFFFF"
              />

              <Text style={styles.bottomText}>
                Stop & Save
              </Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.recordBtn}
              onPress={() => void startRecording()}
            >
              <MaterialIcons
                name="fiber-manual-record"
                size={36}
                color="red"
              />

              <Text style={styles.bottomText}>
                Start Speaking
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
}

// --------------------------------------------------
// STYLES
// --------------------------------------------------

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

  transcriptText: {
    color: "#FFFFFF",
    fontSize: 18,
    lineHeight: 26,
    marginHorizontal: 24,
    marginTop: 24,
    textAlign: "center",
  },

  fullScreen: {
    flex: 1,
    backgroundColor: "#101318",
  },

  header: {
    width: "100%",
    paddingVertical: 14,
    paddingHorizontal: 18,
    backgroundColor: "#101318",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  headerTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },

  closeBtn: {
    padding: 6,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  timerContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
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
    width: "100%",
    paddingVertical: 22,
    alignItems: "center",
    backgroundColor: "#101318",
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

  loadingContainer: {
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
