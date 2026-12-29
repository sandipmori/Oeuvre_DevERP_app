import { Platform, StyleSheet } from 'react-native';
import { ERP_COLOR_CODE } from '../../../utils/constants';

export const styles = StyleSheet.create({
  container: { flex: 1 },
  backBtn: { marginRight: 8 },
  backIcon: { fontSize: 20, color: ERP_COLOR_CODE.ERP_222 },
  dateContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 8,
    marginVertical: Platform.OS === 'android' ? 6 : 8,
    backgroundColor: ERP_COLOR_CODE.ERP_APP_COLOR,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
  },

  sheet: {
    backgroundColor: ERP_COLOR_CODE.ERP_WHITE,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: 20,
  },

  header: {
    height: 50,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: ERP_COLOR_CODE.ERP_222,
  },

  doneText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2563eb', // iOS blue
  },

  divider: {
    height: 1,
    backgroundColor: ERP_COLOR_CODE.ERP_BORDER_LINE,
  },

  picker: {
    height: 220,
  },
  dateRow: {
    flex: 1,

  },
  dateLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: ERP_COLOR_CODE.ERP_1A1A1A,
  },
  dateButton: {
    backgroundColor: ERP_COLOR_CODE.ERP_WHITE,
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: ERP_COLOR_CODE.ERP_BORDER_LINE,
    alignItems: 'center',
    width: '98%'
  },
  dateButtonText: {
    fontSize: 14,
    color: ERP_COLOR_CODE.ERP_1A1A1A,
    fontWeight: '500',
  },
  datePickerModal: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  datePickerContent: {
    backgroundColor: ERP_COLOR_CODE.ERP_WHITE,
    borderRadius: 16,
    padding: 20,
    width: '90%',
    maxHeight: '80%',
  },
  datePickerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: ERP_COLOR_CODE.ERP_1A1A1A,
    textAlign: 'center',
  },
  datePickerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  datePickerDay: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: ERP_COLOR_CODE.ERP_F8F9FA,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 2,
  },
  datePickerDayText: {
    fontSize: 14,
    fontWeight: '600',
    color: ERP_COLOR_CODE.ERP_1A1A1A,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: ERP_COLOR_CODE.ERP_WHITE,
    borderBottomWidth: 1,
    borderBottomColor: ERP_COLOR_CODE.ERP_e0e0e0,
  },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: ERP_COLOR_CODE.ERP_222 },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: ERP_COLOR_CODE.ERP_WHITE,
  },
  recordPunchTime: {
    fontSize: 14,
    color: ERP_COLOR_CODE.ERP_555,
    marginTop: 2,
  },

  loaderText: {
    marginTop: 16,
    fontSize: 16,
    color: ERP_COLOR_CODE.ERP_666,
    textAlign: 'center',
  },
  profileCard: {
    marginTop: 16,
    backgroundColor: ERP_COLOR_CODE.ERP_WHITE,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileAvatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
  },
  selfyAvatar: {
    width: 70,
    height: 70,
    borderRadius: 8,
    marginRight: 14,
  },
  imageCol: { flex: 1, alignItems: 'center' },
  imageLabel: { marginTop: 6, fontSize: 12, color: ERP_COLOR_CODE.ERP_666 },
  placeholderAvatar: { backgroundColor: ERP_COLOR_CODE.ERP_e0e0e0 },
  formGroup: {
    marginBottom: 12,
  },
  formRow: { flexDirection: 'row' },
  label: { fontSize: 14, color: ERP_COLOR_CODE.ERP_BLACK, fontWeight: '600', marginBottom: 6 },
  input: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: ERP_COLOR_CODE.ERP_e0e0e0,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: ERP_COLOR_CODE.ERP_222,
  },
  inputReadonly: {
    backgroundColor: ERP_COLOR_CODE.ERP_f0f0f0,
    color: ERP_COLOR_CODE.ERP_555,
  },
  errorText: { color: ERP_COLOR_CODE.ERP_ERROR, fontSize: 12, marginTop: 4 },
  name: { fontSize: 17, fontWeight: 'bold' },
  email: { fontSize: 13, color: ERP_COLOR_CODE.ERP_555 },
  phone: { fontSize: 13, color: ERP_COLOR_CODE.ERP_888 },
  statusBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  statusText: {
    textAlign: 'center',
    color: ERP_COLOR_CODE.ERP_WHITE,
    fontWeight: '600',
    fontSize: 16,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  locationText: { fontSize: 12, color: ERP_COLOR_CODE.ERP_666, marginTop: 6 },
  loaderOverlay: {},
  listSection: {
    paddingHorizontal: 16,
    marginTop: 32,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: ERP_COLOR_CODE.ERP_333,
    marginBottom: 12,
  },

  recordCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: ERP_COLOR_CODE.ERP_WHITE,
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    elevation: 1,
  },

  recordAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },

  recordName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: ERP_COLOR_CODE.ERP_222,
  },

  recordEmail: {
    fontSize: 12,
    color: ERP_COLOR_CODE.ERP_666,
    marginTop: 2,
  },

  recordDateTime: {
    fontSize: 12,
    color: ERP_COLOR_CODE.ERP_BLACK,
    marginTop: 2,
  },

  statusBadge: (status: 'checkin' | 'checkout') => ({
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
  }),

  statusBadgeText: {
    color: ERP_COLOR_CODE.ERP_WHITE,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  sectionHeader: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: ERP_COLOR_CODE.ERP_WHITE,
    fontWeight: 'bold',
    fontSize: 16,
    color: ERP_COLOR_CODE.ERP_WHITE,
    marginBottom: 10,
  },

  
  attendanceScreen: {
    width: "100%",
  },

  landscapeLayout: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
  },

  landscapeLeft: {
    width: "38%",
    gap: 14,
  },

  landscapeRight: {
    flex: 1,
    gap: 14,
  },

  attendanceProfileCard: {
    padding: 16,
    borderRadius: 18,
    marginBottom: 14,
    elevation: 3,
    shadowColor: "#202938",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },

  profileTopRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  profileImageWrapper: {
    width: 76,
    height: 76,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: "#E9EDF3",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  profileInfo: {
    flex: 1,
    marginLeft: 15,
    justifyContent: "center",
  },

  employeeName: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 0.2,
    marginBottom: 9,
  },

  attendanceStatusBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 4,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
    marginRight: 7,
  },

  statusText: {
    fontSize: 11,
    fontWeight: "700",
  },

  profileDivider: {
    height: 1,
    marginVertical: 15,
  },

  profileFooter: {
    gap: 4,
  },

  profileFooterLabel: {
    fontSize: 11,
    fontWeight: "500",
  },

  profileFooterValue: {
    fontSize: 13,
    fontWeight: "700",
  },

  attendanceFormCard: {
    padding: 17,
    borderRadius: 18,
    marginBottom: 14,
    elevation: 3,
    shadowColor: "#202938",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },

  formHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 22,
  },

  formHeaderIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  formHeaderIconText: {
    fontSize: 23,
    fontWeight: "700",
  },

  formTitle: {
    fontSize: 16,
    fontWeight: "800",
  },

  formSubtitle: {
    fontSize: 11,
    marginTop: 3,
  },

  formGroup: {
    marginBottom: 17,
  },

  modernLabel: {
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 8,
  },

  optionalText: {
    fontSize: 10,
    fontWeight: "400",
    color: "#9299A2",
  },

  modernInputWrapper: {
    minHeight: 49,
    borderWidth: 1,
    borderRadius: 11,
    paddingHorizontal: 13,
    flexDirection: "row",
    alignItems: "center",
  },

  modernInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
    paddingVertical: Platform.OS === "ios" ? 13 : 9,
  },

  readonlyIcon: {
    color: "#20A66A",
    fontSize: 16,
    fontWeight: "800",
    marginLeft: 8,
  },

  modernTextArea: {
    minHeight: 110,
    borderWidth: 1,
    borderRadius: 11,
    paddingHorizontal: 13,
    paddingTop: 13,
    paddingBottom: 13,
    fontSize: 13,
    lineHeight: 20,
  },

  photoCard: {
    padding: 15,
    borderRadius: 18,
    marginBottom: 14,
    elevation: 3,
    shadowColor: "#202938",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },

  photoHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 13,
  },

  photoTitle: {
    fontSize: 14,
    fontWeight: "800",
  },

  photoSubtitle: {
    fontSize: 10,
    marginTop: 4,
  },

  photoCheckBadge: {
    height: 27,
    width: 27,
    borderRadius: 14,
    backgroundColor: "#E5F7ED",
    alignItems: "center",
    justifyContent: "center",
  },

  photoCheckText: {
    color: "#20A66A",
    fontSize: 15,
    fontWeight: "800",
  },

  modernSelfie: {
    width: "100%",
    height: 180,
    borderRadius: 13,
    backgroundColor: "#E9EDF3",
  },

  actionCard: {
    padding: 17,
    borderRadius: 18,
    marginBottom: 5,
    elevation: 3,
    shadowColor: "#202938",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },

  actionTitle: {
    fontSize: 16,
    fontWeight: "800",
    textAlign: "center",
  },

  actionSubtitle: {
    fontSize: 11,
    textAlign: "center",
    marginTop: 5,
    marginBottom: 18,
  },

  errorText: {
    color: "#E05252",
    fontSize: 11,
    marginTop: 5,
  },
});

 