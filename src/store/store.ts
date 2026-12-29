
import { configureStore, combineReducers } from "@reduxjs/toolkit";
import { persistReducer, persistStore } from "redux-persist";
import AsyncStorage from "@react-native-async-storage/async-storage";

import authReducer from "./slices/auth/authSlice";
import themeReducer from "./slices/theme/themeSlice";
import attendanceReducer from "./slices/attendance/attendanceSlice";
import dropdownReducer from "./slices/dropdown/dropdownSlice";
import ajaxReducer from "./slices/ajax/ajaxSlice";
import pageReducer from "./slices/page/pageSlice";
import reloadAppReducer from "./slices/reloadApp/reloadAppSlice";
import syncLocationReducer from "./slices/location/syncLocationSlice";

/* ===================== Persist Config ===================== */

const authPersistConfig = {
  key: "auth",
  storage: AsyncStorage,
  whitelist: [
    "token",
    "isPinLoaded",
    "isAuthenticated",
    "user",
    "appDrawerMenuList",
    "appBottomMenuList",
    "appColorCode",
    "accounts",
    "locationLogs",
    "dashboardBranchId",
    "dashboardTypeId",
    "dashboardControls",
    "dashboardBranches",
    "dashboardTypes",
    "dashboardFiltersUserId",
    "birthdayUsers",
    "attendanceSecurityLevel",
    "selectedBranchIds",
    "selectedBranches", 
    "dashboardBranch",
    "userMaster"
  ],
};

const themePersistConfig = {
  key: "theme",
  storage: AsyncStorage,
  whitelist: ["mode", "langcode"],
};

/* ===================== Persist Reducers ===================== */

const persistedAuthReducer = persistReducer(
  authPersistConfig,
  authReducer
);

const persistedThemeReducer = persistReducer(
  themePersistConfig,
  themeReducer
);

/* ===================== App Reducer ===================== */

const appReducer = combineReducers({
  auth: persistedAuthReducer,
  theme: persistedThemeReducer,

  attendance: attendanceReducer,
  dropdown: dropdownReducer,
  ajax: ajaxReducer,
  page: pageReducer,
  syncLocation: syncLocationReducer,
  reloadApp: reloadAppReducer,
});

/* ===================== Root Reducer ===================== */

const rootReducer = (state: any, action: any) => {
  switch (action.type) {
    case "RESET_APP":
      state = undefined;
      break;

    default:
      break;
  }

  return appReducer(state, action);
};

/* ===================== Store ===================== */

export const store = configureStore({
  reducer: rootReducer,

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          "persist/PERSIST",
          "persist/REHYDRATE",
          "persist/FLUSH",
          "persist/PAUSE",
          "persist/PURGE",
          "persist/REGISTER",
        ],
      },
    }),

  devTools: __DEV__,
});

/* ===================== Persistor ===================== */

export const persistor = persistStore(store);

/* ===================== Types ===================== */

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
