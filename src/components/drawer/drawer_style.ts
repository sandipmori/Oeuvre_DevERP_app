import { Dimensions, Platform, StyleSheet } from 'react-native';
import { ERP_COLOR_CODE } from '../../utils/constants';

export const styles = StyleSheet.create({
  header: {
    top: 38,
    padding: 10,
    alignItems: 'center',
    backgroundColor: ERP_COLOR_CODE.ERP_APP_COLOR,
    borderRadius: 8
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 10,
    marginBottom: 10,
    backgroundColor: ERP_COLOR_CODE.ERP_APP_COLOR,
    borderWidth: 2,
    top: -55,
    left: -40,
    position:'absolute',
    borderColor: ERP_COLOR_CODE.ERP_WHITE
  },
  username: {
    color: ERP_COLOR_CODE.ERP_WHITE,
    fontSize: 18,
    fontWeight: 'bold',
  },

  userPhone: {
    color: '#FFF',
    fontSize: 12,
    marginLeft: 6,
  },
  emailid:{
        color: '#FFF',
  },
  menuContainer: {
    height: Dimensions.get("screen").height * 0.52,
    paddingTop: 10,
    top: 30
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: Platform.OS === 'android' ? 6 :8,
  },
  itemIcon: {
    fontSize: 18,
    marginRight: 10,
  },
  itemLabel: {
    marginLeft: 12,
    fontSize: 14, 
  },
  activeText: {
    color: ERP_COLOR_CODE.ERP_007AFF,
    fontWeight: 'bold',
     fontSize: 16,
  },
  drawerItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 8,
    marginHorizontal: 8,
    marginVertical: 2,
    borderWidth: 0.5,
    borderColor: ERP_COLOR_CODE.ERP_BORDER_LINE
  },
  activeItemBackground: {
    backgroundColor: ERP_COLOR_CODE.ERP_APP_COLOR,
    borderLeftWidth: 4,
    borderLeftColor: ERP_COLOR_CODE.ERP_APP_COLOR,
    borderRadius: 8,
  },
  logoutButton: {
    paddingHorizontal: 20,
    paddingVertical: 4,
    borderTopWidth: 1,
    borderColor: ERP_COLOR_CODE.ERP_APP_COLOR,
    alignContent: 'center',
    alignItems: 'center',
  },
  logoutText: {
    fontWeight: 'bold',
    color: ERP_COLOR_CODE.ERP_APP_COLOR,
  },
   root: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    paddingBottom: 12,
  },

  /* ================= PROFILE HEADER ================= */

  headerWrapper: {
    paddingHorizontal: 4,
    paddingTop: Platform.OS === "ios" ? 12 : 10,
    paddingBottom: 8,
  },

  profileCard: {
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 15,
    paddingBottom: 12,
    overflow: "hidden",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.16,
    shadowRadius: 8,
  },

  headerCircleOne: {
    position: "absolute",
    width: 155,
    height: 155,
    borderRadius: 100,
    backgroundColor: "rgba(255,255,255,0.08)",
    right: -65,
    top: -65,
  },

  headerCircleTwo: {
    position: "absolute",
    width: 105,
    height: 105,
    borderRadius: 100,
    backgroundColor: "rgba(255,255,255,0.07)",
    right: 25,
    bottom: -70,
  },

  profileTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },

  profileBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.16)",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 5,
  },

  profileBadgeText: {
    fontSize: 9,
    color: "#FFFFFF",
    fontWeight: "800",
    letterSpacing: 1,
  },

  profileMainRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
  },

  profileImageWrapper: {
    width: 76,
    height: 76,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.85)",
    padding: 2,
    position: "relative",
  },

  profileImage: {
    width: "100%",
    height: "100%",
    borderRadius: 40,
    backgroundColor: ERP_COLOR_CODE.ERP_f0f0f0,
  },

  profileEditBadge: {
    position: "absolute",
    right: -2,
    bottom: -1,
    width: 24,
    height: 24,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.5)",
  },

  profileInfo: {
    flex: 1,
    justifyContent: "center",
    gap: 4,
  },

  username: {
    fontSize: 18,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: 0.2,
  },

  userRole: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 3,
  },

  profileDetailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  profileDetailText: {
    color: "rgba(255,255,255,0.92)",
    fontSize: 11,
    flexShrink: 1,
  },

  profileBottomLine: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 14,
    paddingTop: 9,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.2)",
    gap: 6,
  },

  profileBottomText: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 10,
    fontWeight: "500",
  },

  /* ================= GREETING ================= */

  greetingCard: {
    marginHorizontal: 4,
    marginTop: 8,
    marginBottom: 19,
    paddingHorizontal: 13,
    paddingVertical: 12,
    borderRadius: 15,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },

  greetingIcon: {
    height: 43,
    width: 43,
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
  },

  greetingInfo: {
    flex: 1,
    gap: 3,
  },

  greetingTitle: {
    fontSize: 14,
    fontWeight: "800",
  },

  greetingSubtitle: {
    fontSize: 11,
    fontWeight: "400",
  },

  /* ================= MENU SECTION ================= */

  menuSection: {
    paddingHorizontal: 14,
    marginBottom: 15,
  },

  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    paddingHorizontal: 3,
    gap: 9,
  },

  sectionTitle: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.3,
  },

  sectionLine: {
    flex: 1,
    height: 1,
  },

  menuCount: {
    fontSize: 10,
    fontWeight: "700",
  },

  menuCard: {
    borderRadius: 17,
    borderWidth: 1,
    paddingHorizontal: 7,
    paddingVertical: 5,
    overflow: "hidden",
  },

  drawerItem: {
    minHeight: 52,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 9,
    marginVertical: 2,
    overflow: "hidden",
  },

  activeIndicator: {
    position: "absolute",
    left: 0,
    top: 12,
    bottom: 12,
    width: 3,
    borderTopRightRadius: 5,
    borderBottomRightRadius: 5,
    backgroundColor: "#FFFFFF",
  },

  menuIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },

  itemLabel: {
    flex: 1,
    fontSize: 13,
    letterSpacing: 0.1,
  },

  menuRight: {
    width: 25,
    alignItems: "center",
    justifyContent: "center",
  },

  menuSeparator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 54,
    marginRight: 9,
  },

  /* ================= BOTTOM ACTIONS ================= */

  bottomActions: {
    flexDirection: "row",
    marginHorizontal: 14,
    gap: 9,
    marginBottom: 14,
  },

  bottomActionItem: {
    flex: 1,
    minHeight: 43,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingHorizontal: 6,
  },

  bottomActionText: {
    fontSize: 11,
    fontWeight: "600",
  },

  /* ================= FOOTER ================= */

  footerWrapper: {
    paddingHorizontal: 14,
    marginTop: "auto",
    paddingBottom: 5,
  },

  companyLogoWrapper: {
    height: 65,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 7,
  },

  companyLogo: {
    width: 120,
    height: 60,
  },

  footerCard: {
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 10,
    alignItems: "center",
  },

  footerCaption: {
    fontSize: 10,
    fontWeight: "500",
    marginBottom: 6,
  },

  footerBrandRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  footerBrandLogo: {
    height: 20,
    width: 20,
  },

  footerBrandText: {
    fontSize: 11,
    fontWeight: "800",
    marginLeft: 7,
    letterSpacing: 0.1,
  },

});
