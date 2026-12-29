import { AttendanceResponse } from "../../../services/api";

export interface AttendanceState {
  loading: boolean;
  error: string | null;
  response: AttendanceResponse | null;
  punchInList: any[];
  punchInListCacheKey: string | null;
  punchInListLoadingKey: string | null;
}
