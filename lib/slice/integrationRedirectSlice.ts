import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface IntegrationRedirectState {
  redirectPath: string | null;
}

const initialState: IntegrationRedirectState = {
  redirectPath: null,
};

const integrationRedirectSlice = createSlice({
  name: "integrationRedirect",
  initialState,
  reducers: {
    setRedirectPath: (state, action: PayloadAction<string>) => {
      state.redirectPath = action.payload;
    },
    clearRedirectPath: (state) => {
      state.redirectPath = null;
    },
  },
});

export const { setRedirectPath, clearRedirectPath } = integrationRedirectSlice.actions;
export default integrationRedirectSlice.reducer;
