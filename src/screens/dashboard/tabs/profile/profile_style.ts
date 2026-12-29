
import { StyleSheet, Platform } from "react-native";

export const styles = StyleSheet.create({
  // Main Layout

  container: {
    flex: 1,
    backgroundColor: "#F5F7FB",
  },

  darkContainer: {
    backgroundColor: "#101318",
  },

  topStrip: {
    height: 5,
    width: "100%",
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
  },

  scrollContainer: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 12,
    paddingTop: 12,
  },

  wideScrollContent: {
    paddingHorizontal: 18,
    paddingTop: 16,
  },

  contentWrapper: {
    width: "100%",
    gap: 14,
  },

  wideContentWrapper: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 16,
  },

  profileColumn: {
    width: "100%",
  },

  accountColumn: {
    width: "100%",
  },

  wideColumn: {
    flex: 1,
    width: 0,
  },

  bottomSpacing: {
    height: 30,
  },

  // Header Actions

  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: Platform.OS === "android" ? 2 : 6,
    marginRight: 5,
  },

  // Account Section

  sectionContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 13,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E9EDF3",

    ...Platform.select({
      ios: {
        shadowColor: "#000000",
        shadowOffset: {
          width: 0,
          height: 3,
        },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },

  darkSectionContainer: {
    backgroundColor: "#1B2029",
    borderColor: "#303744",
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E9EDF3",
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#172033",
  },

  sectionDescription: {
    fontSize: 11,
    color: "#929BAB",
    marginTop: 4,
  },

  sectionHeaderIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
  },

  // Setting Cards

  settingCard: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 68,
    paddingHorizontal: 11,
    paddingVertical: 10,
    marginBottom: 9,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E9EDF3",
    gap: 10,
  },

  darkSettingCard: {
    backgroundColor: "#1B2029",
    borderColor: "#303744",
  },

  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
  },

  settingInfo: {
    flex: 1,
    minWidth: 0,
    justifyContent: "center",
  },

  settingTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#263244",
  },

  settingSubtitle: {
    fontSize: 11,
    color: "#929BAB",
    marginTop: 4,
  },

  accountCount: {
    minWidth: 26,
    height: 26,
    paddingHorizontal: 7,
    borderRadius: 7,
    backgroundColor: "#E8EDFF",
    alignItems: "center",
    justifyContent: "center",
  },

  accountCountText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#4F46E5",
  },

  darkText: {
    color: "#FFFFFF",
  },
});
