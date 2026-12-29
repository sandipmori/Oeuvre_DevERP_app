export type AppThemeMode = "light" | "dark";

export const ACCENT_COLORS_HOME = [
  "#4161d5",
  "#4dbca6fd",
  "#ca9d5a",
  "#ca4747",
  "#7e35cb",
  "#377d5a",
  "#5276b5",
  "#1fa99b",
  "#98561d",
  "#cd4c6f",
  "#5632ac",
  "#1a9951",
  "#495876",
  "#986928",
  "#4cd2d2",
] as const;
export const ACCENT_COLORS = [
  "#E8EDFF",
  "#E1F5F1",
  "#FFF1DC",
  "#FCE8E8",
  "#F3E8FF",
  "#E3F3EB",
  "#E4EEFF",
  "#E1F6F4",
  "#FFF0E3",
  "#FBE8ED",
  "#EFE8FF",
  "#E6F4EC",
  "#EDF2FC",
  "#F8F0E5",
  "#E7F2F2",
] as const;

export const DARK_ACCENT_COLORS = [
  "#263553",
  "#1D403A",
  "#493B29",
  "#462D32",
  "#3B2E4D",
  "#254338",
  "#293C55",
  "#254440",
  "#48382B",
  "#462F3C",
  "#3C304F",
  "#294337",
  "#303D52",
  "#463D30",
  "#294343",
] as const;

export const APP_THEME_COLORS = {
  light: {
    screen: "#F5F7FB",
    surface: "#FFFFFF",
    surfaceSecondary: "#F2F5FA",
    text: "#202938",
    secondaryText: "#778194",
    border: "#E9EDF3",
    header: "#FFFFFF",
    accent: ACCENT_COLORS,
  },
  dark: {
    screen: "#101318",
    surface: "#1B2029",
    surfaceSecondary: "#222A36",
    text: "#FFFFFF",
    secondaryText: "#A6ADBA",
    border: "#303744",
    header: "#101318",
    accent: DARK_ACCENT_COLORS,
  },
} as const;

export const getAppThemeColors = (mode: AppThemeMode) =>
  APP_THEME_COLORS[mode];
