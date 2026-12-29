import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AuthState, MenuItem, DashboardItem } from './type';
import {
  checkAuthStateThunk,
  loginUserThunk,
  removeAccountThunk,
  switchAccountThunk,
  logoutUserThunk,
  getERPMenuThunk,
  getERPDashboardThunk,
  getERPAppConfigMenuThunk,
} from './thunk';
import { loadDashboardFiltersThunk } from "./dashboardFiltersThunk";
import { setERPAppColor } from '../../../utils/constants';

const initialState: AuthState = {
  user: null,
  accounts: [],
  activeAccountId: null,
  isLoading: true,
  isAuthenticated: false,
  error: null,
  menu: [],
  isMenuLoading: false,
  dashboard: [],
  isDashboardLoading: false,
  dashboardControls: [],
  dashboardBranches: [],
  dashboardTypes: [],
  dashboardFiltersUserId: null,
  dashboardFiltersLoading: false,
  dashboardFiltersLoadingUserId: null,
  dashboardFiltersRequestId: null,
  dashboardFiltersError: null,
  activeToken: null,
  isPinLoaded: false,
  dashboardFromDate: '',
  dashboardToDate: '',
  dashboardBranch: '',
  dashboardType: '',
  dashboardBranchId: '',
  dashboardTypeId: '',
  appDrawerMenuList: [],
  appBottomMenuList: [],
  appColorCode: '#F48020',
  isPinVerifyLoaded: false,
  attendanceDone: false,
  locationLogs: [],
  selectedBranches: [],
  selectedBranchIds: "",
  fromDate: '',
  toDate: '',
  attendanceSecurityLevel: '',
  birthdayUsers: [], 
  userMaster: []
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: state => {
      state.error = null;
    },
    addLocation: (state, action) => {
      state.locationLogs.unshift(action.payload);
    },
    updatePinVerifyLoadedState: (state, action: PayloadAction<boolean>) => {
      state.isPinVerifyLoaded = action.payload;
    },
    updateSelectedBranchesState: (state, action) => {
      state.selectedBranches = action.payload;
    },
    setBirthdayUsers: (state, action) => {
      state.birthdayUsers = action.payload;
    },
    updateSelectedBranchIdsState: (state, action) => {
      state.selectedBranchIds = action.payload;
    },
  
    updateSelectedFromDateState: (state, action) => {
      state.fromDate = action.payload;
    },
    updateSelectedToDateState: (state, action) => {
      state.toDate = action.payload;
    },
    updateAppMenuList: (state, action) => {
      state.appBottomMenuList = [];
      state.appDrawerMenuList = [];

    },
    clearDashboardFilters: (state) => {
      state.dashboardFromDate = "";
      state.dashboardToDate = "";
      state.dashboardBranchId = "";
      state.dashboardBranch = "";
      state.dashboardType = "";
      state.dashboardTypeId = "";
    },
    updateAttendanceState: (state, action: PayloadAction<boolean>) => {
      state.attendanceDone = action.payload;
    },
    setIsPinLoaded: state => {
      state.isPinLoaded = true;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    clearAuthState: state => {
      state.dashboardBranch = '';
      (state.dashboardBranchId = ''),
        (state.dashboardFromDate = ''),
        (state.dashboardToDate = ''),
        (state.dashboardType = ''),
        (state.dashboardTypeId = '');
      state.dashboardControls = [];
      state.dashboardBranches = [];
      state.dashboardTypes = [];
      state.dashboardFiltersUserId = null;
      state.dashboardFiltersLoading = false;
      state.dashboardFiltersLoadingUserId = null;
      state.dashboardFiltersRequestId = null;
      state.dashboardFiltersError = null;
    },
    logout: state => {
      state.user = null;
      state.accounts = [];
      state.activeAccountId = null;
      state.isAuthenticated = false;
      state.error = null;
      state.menu = [];
      state.dashboard = [];
      state.dashboardControls = [];
      state.dashboardBranches = [];
      state.dashboardTypes = [];
      state.dashboardFiltersUserId = null;
      state.dashboardFiltersLoading = false;
      state.dashboardFiltersLoadingUserId = null;
      state.dashboardFiltersRequestId = null;
      state.dashboardFiltersError = null;
    },
    setMenu: (state, action: PayloadAction<MenuItem[]>) => {
      state.menu = action?.payload;
    },
    setEmptyMenu: (state, action: PayloadAction<MenuItem[]>) => {
      state.menu = [];
    },
    setMenuLoading: (state, action: PayloadAction<boolean>) => {
      state.isMenuLoading = action?.payload;
    },
    setDashboard: (state, action: PayloadAction<DashboardItem[]>) => {
      state.dashboard = action?.payload;
    },
    setDashboardLoading: (state, action: PayloadAction<boolean>) => {
      state.isDashboardLoading = action?.payload;
    },
    setActiveToken: (state, action: PayloadAction<string | null>) => {
      state.activeToken = action?.payload;
    },
    setActiveDashboardBranchId: (state, action: PayloadAction<string | null>) => {
      state.dashboardBranchId = action?.payload;
    },
    setActiveDashboardTypeId: (state, action: PayloadAction<string | null>) => {
      state.dashboardTypeId = action?.payload;
    },
    setActiveDashboardFromDate: (state, action: PayloadAction<string | null>) => {
      state.dashboardFromDate = action?.payload;
    },
    setActiveDashboardToDate: (state, action: PayloadAction<string | null>) => {
      state.dashboardToDate = action?.payload;
    },
    setActiveDashboardBranch: (state, action: PayloadAction<string | null>) => {
      state.dashboardBranch = action?.payload;
    },
    setActiveDashboardType: (state, action: PayloadAction<string | null>) => {
      state.dashboardType = action?.payload;
    },
     setUpdateUserMaster: (state, action: PayloadAction<string | null>) => {
      console.log("action?.payload", action?.payload)
      state.userMaster = action?.payload;
    },
  },
  extraReducers: builder => {
    builder

      .addCase(checkAuthStateThunk.pending, state => {
        state.isLoading = true;
      })
      .addCase(checkAuthStateThunk.fulfilled, (state, action) => {
  
        if (action.payload) {
          if (action?.payload?.accounts) {
            state.accounts = action?.payload?.accounts;
          } else {
            state.accounts = state?.accounts.map(acc => ({
              ...acc,
              isActive: acc?.id === action?.payload?.accountId,
            }));
          }
          state.activeAccountId = action?.payload?.activeAccountId;
          state.user = action?.payload?.user;
          state.activeToken = action?.payload?.user?.token || null;
          state.isAuthenticated = !!action?.payload?.user;
        }
        state.error = null;
        // state.isLoading = false;
      })
      .addCase(checkAuthStateThunk.rejected, (state, action) => {
        state.isLoading = false;
        // state.user = null;
        // state.isAuthenticated = false;
        state.error = action?.payload as string;
      })

      .addCase(loginUserThunk.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUserThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action?.payload?.user;
        state.activeAccountId = action?.payload?.accountId;
        if (action?.payload?.accounts) {
          state.accounts = action?.payload?.accounts;
        } else {
          state.accounts = state?.accounts.map(acc => ({
            ...acc,
            isActive: acc?.id === action?.payload?.accountId,
          }));
        }
        state.isAuthenticated = true;
        state.activeToken = action?.payload?.user?.token || null;

        state.error = null;
      })
      .addCase(loginUserThunk.rejected, (state, action) => {
        state.isLoading = false;
        // state.user = null;
        // state.isAuthenticated = false;
        state.error = action.payload as string;
      })
      .addCase(switchAccountThunk.pending, state => {
        state.isLoading = true;
      })
      .addCase(switchAccountThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action?.payload?.user;
        state.activeAccountId = action?.payload?.accountId;
        if (action?.payload?.accounts) {
          state.accounts = action?.payload?.accounts;
        } else {
          state.accounts = state?.accounts.map(acc => ({
            ...acc,
            isActive: acc?.id === action?.payload?.accountId,
          }));
        }
        state.activeToken = action?.payload?.user?.token || null;
        // state.userMaster = action?.payload?.userMaster
        state.error = null;
      })
      .addCase(switchAccountThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action?.payload as string;
      })

      .addCase(removeAccountThunk.pending, state => {
        state.isLoading = true;
      })
      .addCase(removeAccountThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action?.payload?.accounts) {
          state.accounts = action?.payload?.accounts;
        } else {
          state.accounts = state?.accounts.map(acc => ({
            ...acc,
            isActive: acc?.id === action?.payload?.accountId,
          }));
        }
        state.user = action?.payload?.user;
        state.activeAccountId = action?.payload?.activeAccountId;
        state.isAuthenticated = !!action?.payload?.user;
        state.activeToken = action?.payload?.user?.token || null;
        state.error = null;
      })
      .addCase(removeAccountThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action?.payload as string;
      })

      .addCase(logoutUserThunk.fulfilled, state => {
        state.isLoading = false;
        state.user = null;
        state.accounts = [];
        state.activeAccountId = null;
        state.isAuthenticated = false;
        state.error = null;
        state.menu = [];
        state.dashboard = [];
        state.activeToken = null;
        state.dashboardControls = [];
        state.dashboardBranches = [];
        state.dashboardTypes = [];
        state.dashboardFiltersUserId = null;
        state.dashboardFiltersLoading = false;
        state.dashboardFiltersLoadingUserId = null;
        state.dashboardFiltersRequestId = null;
        state.dashboardFiltersError = null;
      })
      .addCase(logoutUserThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action?.payload as string;
      })

      .addCase(getERPMenuThunk.pending, state => {
        state.isMenuLoading = true;
        state.error = null;
      })
      .addCase(getERPMenuThunk.fulfilled, (state, action) => {
        state.menu = [];
        try {
          let menuData;
          if (typeof action.payload === 'string') {
            menuData = JSON.parse(action.payload);
          } else {
            menuData = action.payload;
          }

          let menus = [];
          if (menuData) {
            if (menuData.success === 1 && menuData.menus) {
              menus = menuData.menus;
            } else if (menuData.d) {
              try {
                const innerData = JSON.parse(menuData.d);
                if (innerData?.success === 1 && innerData?.menus) {
                  menus = innerData.menus;
                }
              } catch (innerParseError) { }
            }
          }


          state.menu = menus.map((menu: any, index: number) => ({
            id: `menu_${index}`,
            name: menu?.Name ? `${menu?.Name}` : '',
            url: menu?.Link ? `${menu?.Link}` : '',
            icon: menu?.Image ? `${menu?.Image}` : '',
            children: menu?.Datas ? `${menu?.Datas}` : [],
            module: menu?.Module ? `${menu?.Module}` : '',
            materialIcon: menu?.MaterialIcon ? `${menu?.MaterialIcon}` : '',
            moduleMaterialIcon: menu?.ModuleMaterialIcon ? `${menu?.ModuleMaterialIcon}` : '',
            title: menu?.Title ? `${menu?.Title}` : '',
            isReport: menu?.IsReport ? `${menu?.IsReport}` : "",
          }));
          state.error = null;
          state.isMenuLoading = false;
        } catch (error) {
          state.menu = [];
          state.isMenuLoading = false;
        }
      })
      .addCase(getERPMenuThunk.rejected, (state, action) => {
        state.isMenuLoading = false;
        state.error = action.payload as string;
      })

      .addCase(getERPAppConfigMenuThunk.pending, state => {
        state.isMenuLoading = true;
        //
      })
      .addCase(getERPAppConfigMenuThunk.fulfilled, (state, action) => {
        try {
          let menuData;

          if (typeof action.payload === 'string') {
            menuData = JSON.parse(action.payload);
          } else {
            menuData = action.payload;
          }

          // 🔥 FIX: merge broken success + message
          if (menuData?.success && menuData?.message) {
            const fixedString = (menuData.success + menuData.message)
              .replace(/,\s*}/g, '}') // remove invalid commas
              .replace(/:\s*,/g, ': null,'); // fix empty values

            menuData = JSON.parse(fixedString);
          }

   

          state.appBottomMenuList = menuData?.bottom || [];
          state.appDrawerMenuList = menuData?.drawer || [];
          state.appColorCode = menuData?.hexacolor;
          state.attendanceSecurityLevel = menuData?.attendancesecuritylevel || '';

          if (menuData?.hexacolor) {
            setERPAppColor(menuData.hexacolor);
          }

          state.error = null;
          state.isMenuLoading = false;

        } catch (error) {

          state.error = action.payload as string;
          state.appBottomMenuList = [];
          state.appDrawerMenuList = [];
          setERPAppColor('#F48020');
          state.appColorCode = '#F48020';
          state.attendanceSecurityLevel = '0';
        }
      })
      .addCase(getERPAppConfigMenuThunk.rejected, (state, action) => {
        // state.isMenuLoading = false;
         state.menu = [];
        state.error = action.payload as string;
        state.appBottomMenuList = [];
        state.appDrawerMenuList = [];
        setERPAppColor('#F48020');
        state.appColorCode = '#F48020';
        state.isMenuLoading = false;
        state.attendanceSecurityLevel = '0';

      })

      .addCase(getERPDashboardThunk.pending, state => {
        state.isDashboardLoading = true;
      })
      .addCase(getERPDashboardThunk.fulfilled, (state, action) => {
        try {
          let dashboardData;
          if (typeof action?.payload === 'string') {
            dashboardData = JSON.parse(action?.payload);
          } else {
            dashboardData = action?.payload;
          }
          let dashboardItems = [];

          if (dashboardData?.data && dashboardData?.data?.d) {
            try {
              const innerData = JSON.parse(dashboardData?.data?.d);
              if (innerData?.success === 1 && innerData?.dbs) {
                dashboardItems = innerData.dbs;
              }
            } catch (innerParseError) { }
          } else if (dashboardData?.success === 1 && dashboardData?.dbs) {
            dashboardItems = dashboardData?.dbs;
          } else if (dashboardData.d) {
            try {
              const innerData = JSON.parse(dashboardData?.d);
              if (innerData?.success === 1 && innerData?.dbs) {
                dashboardItems = innerData.dbs;
              }
            } catch (innerParseError) { }
          }
          state.dashboard =
            dashboardItems.length > 0
              ? dashboardItems?.map((item: any, index: number) => ({
                id: item?.Link || `dashboard_${index}`,
                name: item?.Name || '',
                data: item?.Data || '',
                url: item?.Link || '',
                title: item?.Title || '',
                isReport: item.IsReport || '',
                footer: item?.footer || '',
                icon: item?.icon || '',
                materialIcon: item?.MaterialIcon || '',
              }))
              : [];
          state.error = null;
          //  state.isDashboardLoading = false;
        } catch (error) {
          // state.isDashboardLoading = false;
          state.dashboard = [];
        } finally {
          // state.isDashboardLoading = false;
        }
      })
      .addCase(getERPDashboardThunk.rejected, (state, action) => {
        state.isDashboardLoading = false;
        state.error = action.payload as string;
      })
      .addCase(loadDashboardFiltersThunk.pending, (state, action) => {
        state.dashboardFiltersLoading = true;
        state.dashboardFiltersLoadingUserId = action.meta.arg.userId;
        state.dashboardFiltersRequestId = action.meta.requestId;
        state.dashboardFiltersError = null;
      })
      .addCase(loadDashboardFiltersThunk.fulfilled, (state, action) => {
        if (state.dashboardFiltersRequestId !== action.meta.requestId) return;

        state.dashboardControls = action.payload.controls;
        state.dashboardBranches = action.payload.branches;
        state.dashboardTypes = action.payload.types;
        state.dashboardFiltersUserId = action.payload.userId;
        state.dashboardFiltersLoading = false;
        state.dashboardFiltersLoadingUserId = null;
        state.dashboardFiltersRequestId = null;
      })
      .addCase(loadDashboardFiltersThunk.rejected, (state, action) => {
        if (state.dashboardFiltersRequestId !== action.meta.requestId) return;

        state.dashboardFiltersLoading = false;
        state.dashboardFiltersLoadingUserId = null;
        state.dashboardFiltersRequestId = null;
        state.dashboardFiltersError =
          action.payload || action.error.message || "Failed to fetch dashboard filters";
      });
  },
});

export const {
  clearError,
  setLoading,
  logout,
  setMenu,
  setEmptyMenu,
  setMenuLoading,
  setDashboard,
  setDashboardLoading,
  setActiveToken,
  setIsPinLoaded,
  setActiveDashboardBranchId,
  setActiveDashboardBranch,
  setActiveDashboardFromDate,
  setActiveDashboardToDate,
  setActiveDashboardType,
  setActiveDashboardTypeId,
  clearAuthState,
  updatePinVerifyLoadedState,
  updateAttendanceState,
  addLocation,
  updateSelectedBranchesState,
  updateSelectedFromDateState,
  updateSelectedToDateState,
  updateSelectedBranchIdsState,
  updateAppMenuList,
  clearDashboardFilters,
  setBirthdayUsers,
  setUpdateUserMaster
} = authSlice.actions;
export default authSlice.reducer;
