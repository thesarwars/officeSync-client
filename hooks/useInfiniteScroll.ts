import { useEffect, useRef, useCallback, useState } from "react";

interface UseInfiniteScrollOptions {
  onLoadMore: () => void;
  hasMore: boolean;
  isLoading: boolean;
  threshold?: number; // Distance from bottom to trigger (0-1, default 0.1 = 10%)
  rootMargin?: string; // Margin around root (default "0px")
}

interface UseInfiniteScrollReturn {
  observerRef: React.RefObject<HTMLDivElement | null>;
  isLoadingMore: boolean;
}


export function useInfiniteScroll({
  onLoadMore,
  hasMore,
  isLoading,
  threshold = 0.1,
  rootMargin = "0px",
}: UseInfiniteScrollOptions): UseInfiniteScrollReturn {
  const observerRef = useRef<HTMLDivElement | null>(null);
  const loadingRef = useRef(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Memoize the callback to prevent recreating observer on every render
  const handleIntersection = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const [entry] = entries;

      // Only trigger if:
      // 1. Element is intersecting (visible)
      // 2. Not currently loading
      // 3. There's more data to load
      if (entry.isIntersecting && !loadingRef.current && hasMore && !isLoading) {
        loadingRef.current = true;
        setIsLoadingMore(true);
        onLoadMore();
      }
    },
    [onLoadMore, hasMore, isLoading]
  );

  useEffect(() => {
    const currentObserverRef = observerRef.current;
    if (!currentObserverRef) return;

    // Create Intersection Observer
    const observer = new IntersectionObserver(handleIntersection, {
      root: null, // Use viewport as root
      rootMargin,
      threshold,
    });

    // Start observing the sentinel element
    observer.observe(currentObserverRef);

    // Cleanup
    return () => {
      if (currentObserverRef) {
        observer.unobserve(currentObserverRef);
      }
      observer.disconnect();
    };
  }, [handleIntersection, threshold, rootMargin]);

  // Reset loading flag when loading completes
  useEffect(() => {
    if (!isLoading) {
      loadingRef.current = false;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsLoadingMore(false);
    }
  }, [isLoading]);

  return {
    observerRef,
    isLoadingMore,
  };
}
