import { useEffect, useRef } from "react";

interface UseCoverPrefetchOptions {
  root?: Element | null;
  rootMargin?: string;
  threshold?: number;
}

export function useCoverPrefetch(options: UseCoverPrefetchOptions = {}) {
  const prefetchedRef = useRef<Set<string>>(new Set());
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    const root = options.root ?? null;
    observerRef.current = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const img = entry.target as HTMLImageElement;
            const src = img.dataset.prefetchSrc;
            if (src && !prefetchedRef.current.has(src)) {
              prefetchedRef.current.add(src);
              const preload = document.createElement("link");
              preload.rel = "prefetch";
              preload.as = "image";
              preload.href = src;
              preload.fetchPriority = "high";
              document.head.appendChild(preload);
            }
          }
        }
      },
      {
        root: root as Element | null,
        rootMargin: options.rootMargin ?? "200px 0px",
        threshold: options.threshold ?? 0,
      },
    );

    return () => {
      observerRef.current?.disconnect();
    };
  }, [options.root, options.rootMargin, options.threshold]);

  function observe(element: Element | null) {
    if (element && observerRef.current) {
      observerRef.current.observe(element);
    }
  }

  function unobserve(element: Element | null) {
    if (element && observerRef.current) {
      observerRef.current.unobserve(element);
    }
  }

  return { observe, unobserve, prefetched: prefetchedRef.current };
}
