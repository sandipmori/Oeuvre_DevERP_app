import { Platform, View } from "react-native";
import {
  createStackNavigator,
  CardStyleInterpolators,
} from "@react-navigation/stack";

import DrawerNavigator from "./DrawerNavigator";
import TabNavigator from "./TabNavigator";
import { ERP_COLOR_CODE } from "../utils/constants";
import { useAppSelector } from "../store/hooks";
import MaterialIcons from "@react-native-vector-icons/material-icons";
const Stack = createStackNavigator<any>();

const StackNavigator = () => {
  const { isPinLoaded } = useAppSelector((state) => state?.auth);
  const theme = useAppSelector((state) => state?.theme.mode);
  const isDark = theme === "dark";
  const smoothTransition = {
    gestureEnabled: Platform.OS === 'ios' ? true : false,
    cardStyleInterpolator: ({ current }) => ({
      cardStyle: {
        opacity: current.progress,
      },
    }),
  };

  const screenOptions = {
    headerShown: true,

    headerTitleAlign: "left",

    headerBackImage: () => (
      <View
        style={{
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <MaterialIcons
          name="chevron-left"
          size={28}
          color="#fff"
        />
      </View>
    ),

    headerStyle: {
      backgroundColor: isDark ? "#101318" : ERP_COLOR_CODE.ERP_APP_COLOR,
      elevation: 0,
      shadowOpacity: 0,
    },
    headerBackTitleVisible: false,
    headerLeftContainerStyle: {
      paddingLeft: Platform.OS === 'ios' ? 10 : 6,
      marginLeft: 0,
    },

    headerRightContainerStyle: {
      paddingRight: 0,
      marginRight: 0,
    },

    headerTitleContainerStyle: {
      left: 0,
      right: 0,
      paddingHorizontal: 0,
      marginHorizontal: 0,
    },

    headerTintColor: ERP_COLOR_CODE.ERP_WHITE,

    headerTitleStyle: {
      fontSize: 14,
      fontWeight: "400",
      color: ERP_COLOR_CODE.ERP_WHITE,
      paddingHorizontal: 0,
      marginHorizontal: 0,
    },

    cardStyleInterpolator:
      CardStyleInterpolators.forHorizontalIOS,

    gestureEnabled: Platform.OS === 'ios' ? true : false,
    gestureDirection: "horizontal",

    transitionSpec: {
      open: {
        animation: "timing",
        config: {
          duration: 300,
        },
      },
      close: {
        animation: "timing",
        config: {
          duration: 300,
        },
      },
    },

    ...smoothTransition,
  };

  const menuScreenOptions = {
    ...screenOptions,
    cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
  };

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        headerStyle: {},
      }}
    >
      {isPinLoaded === true && (
        <Stack.Screen
          name="Startup"
          getComponent={() => require("../screens/dashboard/startup/StartupScreen").default}
          options={smoothTransition}
        />
      )}
      <Stack.Screen
        name="Drawer"
        component={DrawerNavigator}
        options={smoothTransition}
      />
      <Stack.Screen
        options={screenOptions}
        name="Settings"
        getComponent={() => require("../screens/dashboard/settings/SettingsScreen").default}
      />
      <Stack.Screen
        options={screenOptions}
        name="PinSet"
        getComponent={() => require("../screens/dashboard/pinset/Pinset").default}
      />
      <Stack.Screen
        options={{
          headerShown: false,
        }}
        name="PinVerify"
        getComponent={() => require("../screens/dashboard/pinset/PinVerify").default}
      />
      <Stack.Screen name="Home" component={TabNavigator} />
      <Stack.Screen
        name="Attendance"
        getComponent={() => require("../screens/dashboard/attendance/AttendanceScreen").default}
        options={{
          ...screenOptions,
          gestureEnabled: false,
        }}
      />

      <Stack.Screen
        options={screenOptions}
        name="MyAttendance"
        getComponent={() => require("../screens/dashboard/attendance/AttendanceScreen").default}
      />
      {/* <Stack.Screen
        options={screenOptions}
        name="Business"
        component={DisplayScreen}
      /> */}
      {/* <Stack.Screen options={screenOptions} name="File Manager" component={ScanScreen} /> */}

      <Stack.Screen
        options={{
          ...menuScreenOptions,
          gestureEnabled: false,
        }}
        name="Privacy Policy"
        getComponent={() => require("../screens/dashboard/privacy/PrivacyPolicyScreen").default}
      />
      {/* <Stack.Screen 
        options={screenOptions}
        name="Web"
        component={WebScreen} 
      /> */}

      <Stack.Screen
        options={menuScreenOptions}
        name="Page"
        getComponent={() => require("../screens/dashboard/page/Page").default}
      />
      <Stack.Screen
        options={menuScreenOptions}
        name="List"
        getComponent={() => require("../screens/dashboard/list_page/ListScreen").default}
      />
      <Stack.Screen
        options={screenOptions}
        name="LocationTrack"
        getComponent={() => require("../screens/dashboard/tabs/home/LocationTrack").default}
      />
      <Stack.Screen

        options={{  // ❌ hide back button (iOS)
          gestureEnabled: false,    // ❌ disable swipe back (iOS)
        }}
        name="FaceCameraScreen"
        getComponent={() => require("../screens/dashboard/attendance/components/FaceCameraScreen").default}
      />
      {/* <Stack.Screen
        name="Tasks"
        component={DisplayScreen}
        options={screenOptions}
      /> */}
      {/* <Stack.Screen
  name="TextScannerScreen"
  component={TextScannerScreen}
  options={{
    headerShown: false,
  }}
/> */}

    </Stack.Navigator>
  );
};

export default StackNavigator;
