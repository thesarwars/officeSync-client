import { createSlice } from "@reduxjs/toolkit";

/**
 * A lightweight slice that tracks how many times the notification list
 * has been externally invalidated (e.g. from a socket event).
 *
 * Components can watch `notificationVersion` and reset their local `page`
 * state back to 1 whenever its value changes.
 */
const notificationVersionSlice = createSlice({
  name: "notificationVersion",
  initialState: { version: 0 },
  reducers: {
    bumpNotificationVersion: (state) => {
      state.version += 1;
    },
  },
});

export const { bumpNotificationVersion } = notificationVersionSlice.actions;
export default notificationVersionSlice.reducer;
