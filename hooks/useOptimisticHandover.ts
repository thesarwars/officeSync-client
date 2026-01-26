/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect, useRef, useMemo, useCallback } from "react";

export function useOptimisticHandover<T extends Record<string, any>>(serverData: T | null | undefined) {
  const [optimisticUpdates, setOptimisticUpdates] = useState<Partial<T>>({});
  const lastSeenServer = useRef<T | null>(null);

  const displayData = useMemo(() => {
    if (!serverData) return null;
    return { ...serverData, ...optimisticUpdates } as T;
  }, [serverData, optimisticUpdates]);

  // generate only id string for comparison
  const getComparableValue = useCallback((val: any): string => {
    if (val == null) return "";
    
    // if array (assignees, labels), sort ids string
    if (Array.isArray(val)) {
      return val
        .map((item) => (item?.id ? String(item.id) : String(item)))
        .sort()
        .join(",");
    }

    // if object (status, team), only id
    if (typeof val === "object" && val.id) {
      return String(val.id);
    }

    // otherwise string
    return String(val);
  }, []);

  useEffect(() => {
    if (!serverData || Object.keys(optimisticUpdates).length === 0) {
      lastSeenServer.current = serverData || null;
      return;
    }

    setOptimisticUpdates((prev) => {
      const next = { ...prev };
      let changed = false;

      for (const key in next) {
        const field = key as keyof T;
        const optimisticVal = getComparableValue(next[field]);
        const currentServerVal = getComparableValue(serverData[field]);
        const lastServerVal = getComparableValue(lastSeenServer.current?.[field]);

        // 1. Matching (Success Handover): server value now equals optimistic value
        if (optimisticVal === currentServerVal) {
          delete next[field];
          changed = true;
          continue;
        }

        /**
         * 2. Conflict Detection:
         * if server data changed (current != last) 
         * and it doesn't match our optimistic value,
         * then we only delete optimistic state.
         */
        if (lastSyncedServerExists() && currentServerVal !== lastServerVal) {
             // if server data changed but it doesn't match our optimistic value
             delete next[field];
             changed = true;
        }
      }

      function lastSyncedServerExists() {
        return lastSeenServer.current !== null;
      }

      return changed ? next : prev;
    });

    lastSeenServer.current = serverData || null;
  }, [serverData, optimisticUpdates, getComparableValue]);

  const clearOptimistic = useCallback(() => setOptimisticUpdates({}), []);
  
  const updateOptimistic = useCallback((updates: Partial<T>) => {
    setOptimisticUpdates(prev => ({ ...prev, ...updates }));
  }, []);

  return {
    displayData,
    optimisticUpdates,
    updateOptimistic,
    clearOptimistic,
    setOptimisticUpdates
  };
}