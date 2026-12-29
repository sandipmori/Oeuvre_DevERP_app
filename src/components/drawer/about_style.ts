
import { StyleSheet, Platform } from "react-native";

export const styles = StyleSheet.create({

  /* ================= MODAL ================= */

  modalRoot: {
    flex: 1,
    justifyContent: "flex-end",
  },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.55)",
  },

  sheet: {
    width: "100%",
    position: "absolute",
    bottom: 0,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    borderWidth: 1,
    paddingTop: 5,
    overflow: "hidden",
    elevation: 20,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: -5,
    },
    shadowOpacity: 0.2,
    shadowRadius: 15,
  },

  /* ================= TOP HEADER ================= */

  topArea: {
    paddingHorizontal: 18,
    paddingTop: 5,
    paddingBottom: 12,
  },

  handle: {
    width: 44,
    height: 5,
    borderRadius: 10,
    alignSelf: "center",
    marginBottom: 15,
  },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  topBarLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },

  topBarIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },

  topBarTitle: {
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0.2,
  },

  topBarSubtitle: {
    fontSize: 11,
    marginTop: 3,
  },

  closeButton: {
    height: 36,
    width: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  /* ================= SCROLL ================= */

  scrollContent: {
    paddingHorizontal: 15,
    paddingBottom: 25,
    flexGrow: 1,
  },

  /* ================= COMPANY CARD ================= */

  companyCard: {
    borderRadius: 19,
    minHeight: 125,
    paddingHorizontal: 16,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 17,
    overflow: "hidden",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.13,
    shadowRadius: 6,
  },

  decorCircleOne: {
    position: "absolute",
    width: 150,
    height: 150,
    borderRadius: 100,
    backgroundColor: "rgba(255,255,255,0.08)",
    right: -50,
    top: -80,
  },

  decorCircleTwo: {
    position: "absolute",
    width: 100,
    height: 100,
    borderRadius: 100,
    backgroundColor: "rgba(255,255,255,0.08)",
    right: 85,
    bottom: -65,
  },

  companyLogoWrapper: {
    width: 76,
    height: 76,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    padding: 8,
    marginRight: 15,
    elevation: 3,
  },

  companyLogo: {
    width: "100%",
    height: "100%",
  },

  companyInfo: {
    flex: 1,
    justifyContent: "center",
  },

  companyName: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: 0.1,
  },

  companyDescription: {
    color: "rgba(255,255,255,0.88)",
    fontSize: 12,
    marginTop: 5,
  },

  companyBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.16)",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 10,
    gap: 5,
  },

  companyBadgeText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.5,
  },

  /* ================= CONTENT GRID ================= */

  contentGrid: {
    width: "100%",
    flexDirection: "column",
  },

  landscapeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "stretch",
  },

  gridItem: {
    width: "100%",
  },

  /* ================= SECTION CARD ================= */

  sectionCard: {
    borderRadius: 16,
    padding: 14,
    marginBottom: 13,
    borderWidth: 1,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.04,
    shadowRadius: 5,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 13,
    gap: 10,
  },

  sectionIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },

  sectionTitle: {
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: 0.2,
  },

  /* ================= CONTACT ================= */

  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 48,
    gap: 11,
    paddingVertical: 5,
  },

  contactIcon: {
    width: 37,
    height: 37,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },

  contactInfo: {
    flex: 1,
    gap: 3,
  },

  contactTitle: {
    fontSize: 12,
    fontWeight: "700",
  },

  contactSubtitle: {
    fontSize: 10,
    fontWeight: "400",
  },

  innerSeparator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 48,
    marginVertical: 4,
  },

  /* ================= ADDRESS ================= */

  addressRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    paddingVertical: 5,
  },

  addressIcon: {
    width: 39,
    height: 39,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },

  addressTitle: {
    fontSize: 12,
    fontWeight: "800",
    marginBottom: 7,
  },

  addressText: {
    fontSize: 11,
    lineHeight: 19,
  },

  /* ================= SOCIAL ================= */

  socialGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 9,
  },

  socialItem: {
    width: "48%",
    minHeight: 65,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 9,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  socialIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },

  socialText: {
    flex: 1,
    fontSize: 11,
    fontWeight: "700",
  },

  /* ================= FOOTER ================= */

  footer: {
    borderTopWidth: 1,
    alignItems: "center",
    paddingTop: 14,
    marginTop: 3,
    paddingBottom: Platform.OS === "ios" ? 10 : 5,
  },

  footerText: {
    fontSize: 10,
    fontWeight: "500",
  },

  footerBrand: {
    fontSize: 12,
    fontWeight: "800",
    marginTop: 4,
  },

  footerCopyright: {
    fontSize: 9,
    marginTop: 4,
  },

});
