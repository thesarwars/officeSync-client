import { createSlice, PayloadAction } from "@reduxjs/toolkit";

// Back-office staff role (mirrors BackofficeRole in
// backend/src/modules/back-office/schema/backoffice-user.schema.ts). Kept as a plain
// string union here rather than importing backend code — the client and backend are
// separate deployables and the client must not depend on backend source paths.
export type BackofficeRole =
  | "super_admin"
  | "support"
  | "finance"
  | "engineer"
  | "read_only";

export interface BackofficeStaff {
  id: string;
  email: string;
  fullName: string;
  role: BackofficeRole;
  permissions: string[];
  mustChangePassword: boolean;
}

interface BackofficeUserState {
  staff: BackofficeStaff | null;
  isAuthenticated: boolean;
}

const initialState: BackofficeUserState = {
  staff: null,
  isAuthenticated: false,
};

const backofficeUserSlice = createSlice({
  name: "backofficeUser",
  initialState,
  reducers: {
    setBackofficeStaff: (state, action: PayloadAction<BackofficeStaff>) => {
      state.staff = action.payload;
      state.isAuthenticated = true;
    },
    updateBackofficeStaff: (
      state,
      action: PayloadAction<Partial<BackofficeStaff>>
    ) => {
      if (state.staff) {
        state.staff = { ...state.staff, ...action.payload };
      }
    },
    clearBackofficeStaff: (state) => {
      state.staff = null;
      state.isAuthenticated = false;
    },
  },
});

export const { setBackofficeStaff, updateBackofficeStaff, clearBackofficeStaff } =
  backofficeUserSlice.actions;
export default backofficeUserSlice.reducer;
