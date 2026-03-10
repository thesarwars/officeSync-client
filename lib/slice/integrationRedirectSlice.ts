import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface IntegrationRedirectState {
  redirectPath: string | null;
  isConnected: boolean;
}

const initialState: IntegrationRedirectState = {
  redirectPath: null,
  isConnected: false,
};

const integrationRedirectSlice = createSlice({
  name: "integrationRedirect",
  initialState,
  reducers: {
    setRedirectPath: (state, action: PayloadAction<string>) => {
      state.redirectPath = action.payload;
    },
    setIsConnected: (state, action: PayloadAction<boolean>) => {
      state.isConnected = action.payload;
    },
    clearRedirectPath: (state) => {
      state.redirectPath = null;
    },
    resetIntegration: (state) => {
      state.isConnected = false;
      state.redirectPath = null;
    },
  },
});

export const { setRedirectPath, setIsConnected, clearRedirectPath, resetIntegration } = integrationRedirectSlice.actions;
export default integrationRedirectSlice.reducer;
