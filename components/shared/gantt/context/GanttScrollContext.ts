import React from "react";

export interface GanttScrollState {
  scrollLeft: number;
  scrollTop: number;
  viewportWidth: number;
  viewportHeight: number;
}

export interface GanttScrollContextValue {
  /** Read current scroll values synchronously without subscribing (no re-render) */
  getState: () => GanttScrollState;
  /** Subscribe to scroll changes. Returns unsubscribe function. */
  subscribe: (listener: (state: GanttScrollState) => void) => () => void;
}

export const GanttScrollContext =
  React.createContext<GanttScrollContextValue | null>(null);
