/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect, useRef, useMemo, useCallback } from "react";


export function useOptimisticHandover<T extends Record<string, any>>(serverData: T | null | undefined) {
  const [optimisticUpdates, setOptimisticUpdates] = useState<Partial<T>>({});
  const lastSeenServer = useRef<T | null>(null);

  // Computed display data: server data overlaid with optimistic updates
  const displayData = useMemo(() => {
    if (!serverData) return null;
    return { ...serverData, ...optimisticUpdates } as T;
  }, [serverData, optimisticUpdates]);

  const serverDataToIdString = useCallback((data: any[]): string => {
    return data
      .map((item) => (item?.id ? String(item.id) : String(item)))
      .sort()
      .join(",");
  }, []);


  const isMatch = useCallback((serverVal: any, optimisticVal: any): boolean => {
    if (serverVal === optimisticVal) return true;
    if (!serverVal || !optimisticVal) return false;

    // Handle arrays (e.g., assignees)
    if (Array.isArray(serverVal) && Array.isArray(optimisticVal)) {
      if (serverVal.length !== optimisticVal.length) return false;
      // Compare by IDs if available
      const serverIds = serverDataToIdString(serverVal);
      const optimisticIds = serverDataToIdString(optimisticVal);
      return serverIds === optimisticIds;
    }

    // Handle objects with IDs (e.g., status, team, project)
    if (typeof serverVal === "object" && typeof optimisticVal === "object") {
      if (serverVal.id && optimisticVal.id) {
        return serverVal.id === optimisticVal.id;
      }
    }

    return false;
  }, [serverDataToIdString]);

  /**
   * Effect to clear optimistic state when server state catches up or changes.
   */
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
        const currentOptimisticVal = next[field];
        const currentServerVal = serverData[field];
        const lastServerVal = lastSeenServer.current ? lastSeenServer.current[field] : undefined;

        // 1. Match: server value now equals optimistic value
        if (isMatch(currentServerVal, currentOptimisticVal)) {
          delete next[field];
          changed = true;
          continue;
        }

        // 2. Conflict: server value changed to something else entirely
        // checking against lastSeenServer avoids infinite loops or clearing on irrelevant server ticks
        if (lastSeenServer.current && !isMatch(currentServerVal, lastServerVal)) {
          delete next[field];
          changed = true;
        }
      }

      return changed ? next : prev;
    });

    lastSeenServer.current = serverData || null;
  }, [serverData, optimisticUpdates, isMatch]);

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
