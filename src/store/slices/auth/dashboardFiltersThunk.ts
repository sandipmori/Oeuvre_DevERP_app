import { createAsyncThunk } from "@reduxjs/toolkit";
import { getDDLThunk } from "../dropdown/thunk";
import { getERPPageThunk } from "./thunk";

export interface DashboardFiltersPayload {
  userId: string;
  controls: any[];
  branches: any[];
  types: any[];
}

export const loadDashboardFiltersThunk = createAsyncThunk<
  DashboardFiltersPayload,
  { userId: string; useCachedControls?: boolean },
  { rejectValue: string }
>(
  "auth/loadDashboardFilters",
  async ({ userId, useCachedControls }, { dispatch, getState, rejectWithValue }) => {
    try {
      const state = getState() as {
        auth?: {
          dashboardFiltersUserId?: string | null;
          dashboardControls?: any[];
        };
      };
      const cachedControls =
        useCachedControls &&
        state.auth?.dashboardFiltersUserId === userId
          ? state.auth.dashboardControls
          : undefined;
      let controls = cachedControls;
      if (!controls) {
        const page = await dispatch(
          getERPPageThunk({ page: "Dashboard", id: "" }),
        ).unwrap();
        controls = (page?.pagectl || []).map((control) => ({
          ...control,
          disabled: String(control?.disabled ?? "0"),
          visible: String(control?.visible ?? "1"),
          mandatory: String(control?.mandatory ?? "0"),
        }));
      }
      const branchControl = controls.find(
        (control) => control.fieldtitle === "Branch",
      );
      const typeControl = controls.find(
        (control) => control.fieldtitle === "Type",
      );

      if (!branchControl || !typeControl) {
        return { userId, controls, branches: [], types: [] };
      }

      const branchResponse = await dispatch(
        getDDLThunk({
          dtlid: branchControl.dtlid,
          where: `UserID in (${userId}, -1) AND selected = 1`,
        }),
      ).unwrap();
      const typeResponse = await dispatch(
        getDDLThunk({
          dtlid: typeControl.dtlid,
          where: `UserID in (${userId}, -1)`,
        }),
      ).unwrap();

      return {
        userId,
        controls,
        branches: (branchResponse?.data ?? []).filter(
          (item) => item.value !== -1,
        ),
        types: typeResponse?.data ?? [],
      };
    } catch (error) {
      const message =
        typeof error === "string" ? error : error?.message;
      return rejectWithValue(message || "Failed to fetch dashboard filters");
    }
  },
);
