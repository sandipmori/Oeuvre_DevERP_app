import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { AttendanceResponse } from "../../../services/api";
import { AttendanceState } from "./type";
import { getLastPunchInThunk, markAttendanceThunk } from "./thunk";

const initialState: AttendanceState = {
  loading: false,
  error: null,
  response: null,
  punchInList: [],
  punchInListCacheKey: null,
  punchInListLoadingKey: null,
};

export const buildPunchInListCacheKey = (
  userId: string,
  companyCode: string,
  fromDate: string,
  toDate: string,
) => JSON.stringify([userId, companyCode, fromDate, toDate]);

const attendanceSlice = createSlice({
  name: "attendance",
  initialState,
  reducers: {
    resetAttendanceState: (state) => {
      state.loading = false;
      state.error = null;
      state.response = null;
      state.punchInList = [];
      state.punchInListCacheKey = null;
      state.punchInListLoadingKey = null;
    },
    setResponse: (state, action: any) => {
      state.response = action.payload;
    },
    setPunchInListCache: (
      state,
      action: PayloadAction<{ key: string; data: any[] }>,
    ) => {
      state.punchInList = action.payload.data;
      state.punchInListCacheKey = action.payload.key;
    },
    setPunchInListLoadingKey: (
      state,
      action: PayloadAction<{ key: string; loading: boolean }>,
    ) => {
      if (action.payload.loading) {
        state.punchInListLoadingKey = action.payload.key;
      } else if (state.punchInListLoadingKey === action.payload.key) {
        state.punchInListLoadingKey = null;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(markAttendanceThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.response = null;
      })
      .addCase(
        markAttendanceThunk.fulfilled,
        (state, action: PayloadAction<AttendanceResponse>) => {
          state.loading = false;
          state.response = action.payload;
        },
      )
      .addCase(markAttendanceThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(getLastPunchInThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        getLastPunchInThunk.fulfilled,
        (state, action: PayloadAction<AttendanceResponse>) => {
          state.loading = false;
          state.response = action.payload;
        },
      )
      .addCase(getLastPunchInThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  resetAttendanceState,
  setResponse,
  setPunchInListCache,
  setPunchInListLoadingKey,
} = attendanceSlice.actions;
export default attendanceSlice.reducer;
