import { TextStyle, ViewStyle } from "react-native";

export type ERPButtonStatus = "idle" | "running" | "done" | "failed";

export interface ERPButtonProps {
  text: string;
  onPress: () => void;
  color?: string;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  activeOpacity?: number;
  isLoading?: any;
  isApiLoading?: any
  actionStatus?: ERPButtonStatus;
}
