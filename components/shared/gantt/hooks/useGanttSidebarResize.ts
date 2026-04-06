import { useState, useCallback, useRef, useLayoutEffect, useEffect } from "react";

/**
 * useGanttSidebarResize
 * 
 * Optimized hook for horizontal sidebar resizing using direct DOM manipulation
 * and CSS variables to avoid React re-renders during the drag interaction.
 */
export const useGanttSidebarResize = (storageKey: string = "gantt-sidebar-width") => {
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem(storageKey);
      return saved ? parseInt(saved, 10) : 280;
    }
    return 280;
  });
  
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDraggingInternalRef = useRef(false);

  // ─── 1. Initial State Sync ────────────────────────────────────────────────
  useLayoutEffect(() => {
    if (containerRef.current) {
      containerRef.current.style.setProperty("--gantt-sidebar-width", `${sidebarWidth}px`);
    }
  }, [sidebarWidth]);

  const startResize = useCallback((clientX: number) => {
    setIsDragging(true);
    isDraggingInternalRef.current = true;
    
    const startX = clientX;
    const startWidth = sidebarWidth;

    const handleMove = (moveX: number) => {
      const delta = moveX - startX;
      const newWidth = Math.min(Math.max(startWidth + delta, 200), 800);
      
      if (containerRef.current) {
        // Direct DOM manipulation for 60fps smoothing
        containerRef.current.style.setProperty("--gantt-sidebar-width", `${newWidth}px`);
      }
    };

    const handleEnd = (endX: number) => {
      const delta = endX - startX;
      const finalWidth = Math.min(Math.max(startWidth + delta, 200), 800);
      
      setIsDragging(false);
      isDraggingInternalRef.current = false;
      setSidebarWidth(finalWidth);
      localStorage.setItem(storageKey, finalWidth.toString());
      
      cleanup();
    };

    // Event Adapters
    const onMouseMove = (e: MouseEvent) => handleMove(e.clientX);
    const onMouseUp = (e: MouseEvent) => handleEnd(e.clientX);
    const onTouchMove = (e: TouchEvent) => handleMove(e.touches[0].clientX);
    const onTouchEnd = (e: TouchEvent) => handleEnd(e.changedTouches[0].clientX);

    const cleanup = () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("touchend", onTouchEnd);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      document.body.style.webkitUserSelect = "";
    };

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
    document.addEventListener("touchmove", onTouchMove, { passive: false });
    document.addEventListener("touchend", onTouchEnd);
    
    // Prevent text selection and change cursor for the entire body during drag
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    document.body.style.webkitUserSelect = "none";

    return cleanup;
  }, [sidebarWidth, storageKey]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    startResize(e.clientX);
  }, [startResize]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    startResize(e.touches[0].clientX);
  }, [startResize]);

  // ─── 4. Memory Leak Prevention ───────────────────────────────────────────
  useEffect(() => {
    return () => {
      if (isDraggingInternalRef.current) {
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
        document.body.style.webkitUserSelect = "";
      }
    };
  }, []);

  return {
    sidebarWidth,
    isDragging,
    containerRef,
    handleMouseDown,
    handleTouchStart
  };
};
