import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface OnboardingState {
  teamId: string | null;
}

const initialState: OnboardingState = {
  teamId: null,
};

const onboardingSlice = createSlice({
  name: "onboarding",
  initialState,
  reducers: {
    setTeamId: (state, action: PayloadAction<string>) => {
      state.teamId = action.payload;
    },
    updateTeamId: (state, action: PayloadAction<string>) => {
      state.teamId = action.payload;
    },
    removeTeamId: (state) => {
      state.teamId = null;
    },
  },
});

export const { setTeamId, updateTeamId, removeTeamId } = onboardingSlice.actions;
export default onboardingSlice.reducer;
