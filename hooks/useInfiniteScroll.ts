import { useEffect, useRef, useCallback, useState } from "react";

interface UseInfiniteScrollOptions {
  onLoadMore: () => void;
  hasMore: boolean;
  isLoading: boolean;
  threshold?: number; // Distance from bottom to trigger (0-1, default 0.1 = 10%)
  rootMargin?: string; // Margin around root (default "0px")
}

interface UseInfiniteScrollReturn {
  observerRef: (node: HTMLDivElement | null) => void;
  isLoadingMore: boolean;
}

export function useInfiniteScroll({
  onLoadMore,
  hasMore,
  isLoading,
  threshold = 0.1,
  rootMargin = "0px",
}: UseInfiniteScrollOptions): UseInfiniteScrollReturn {
   const [isLoadingMore, setIsLoadingMore] = useState(false);
   const [prevIsLoading, setPrevIsLoading] = useState(isLoading);
   const observer = useRef<IntersectionObserver | null>(null);
  
  // Use a ref for values that need to be accessed in the observer callback
  // without re-creating the observer itself unnecessarily.
  const optionsRef = useRef({ onLoadMore, hasMore, isLoading });

  useEffect(() => {
    optionsRef.current = { onLoadMore, hasMore, isLoading };
  }, [onLoadMore, hasMore, isLoading]);

  const observerRef = useCallback(
    (node: HTMLDivElement | null) => {
      // Disconnect existing observer
      if (observer.current) {
        observer.current.disconnect();
        observer.current = null;
      }

      // If no node, just exit
      if (!node) return;

      // Create new observer
      observer.current = new IntersectionObserver(
        (entries) => {
          const [entry] = entries;
          const { hasMore, isLoading, onLoadMore } = optionsRef.current;

          if (entry.isIntersecting && hasMore && !isLoading) {
            setIsLoadingMore(true);
            onLoadMore();
          }
        },
        {
          root: null,
          rootMargin: rootMargin || "50px",
          threshold: threshold ?? 0,
        }
      );

      // Start observing the new node
      observer.current.observe(node);
    },
    [threshold, rootMargin]
  );

  // Clean up observer on unmount
  useEffect(() => {
    return () => {
      if (observer.current) {
        observer.current.disconnect();
      }
    };
  }, []);

  // Sync state during render (replaces useEffect that caused flickering/cascading renders)
  if (isLoading !== prevIsLoading) {
    setPrevIsLoading(isLoading);
    if (!isLoading && isLoadingMore) {
      setIsLoadingMore(false);
    }
  }

  return {
    observerRef,
    isLoadingMore,
  };
}
