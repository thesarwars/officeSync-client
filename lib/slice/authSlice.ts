import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface AuthState {
  action: string | null;
}

const initialState: AuthState = {
  action: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAuthAction: (state, action: PayloadAction<string>) => {
      state.action = action.payload;
    },
    clearAuthAction: (state) => {
      state.action = null;
    },
  },
});

export const { setAuthAction, clearAuthAction } = authSlice.actions;
export default authSlice.reducer;
