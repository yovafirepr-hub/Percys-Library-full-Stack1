import { useCallback, useRef } from "react";

export interface LazyImageEntry {
  id: string;
  src: string;
  element: HTMLImageElement;
  loaded: boolean;
}

export function useLazyImages() {
  const imagesRef = useRef<Map<string, LazyImageEntry>>(new Map());
  const observerRef = useRef<IntersectionObserver | null>(null);

  const getObserver = useCallback(() => {
    if (!observerRef.current) {
      observerRef.current = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              const img = entry.target as HTMLImageElement;
              const entryData = imagesRef.current.get(img.dataset.lazyId ?? "");
              if (entryData && !entryData.loaded) {
                img.src = entryData.src;
                entryData.loaded = true;
                observerRef.current?.unobserve(img);
              }
            }
          }
        },
        {
          rootMargin: "100px 0px",
          threshold: 0,
        },
      );
    }
    return observerRef.current;
  }, []);

  const registerImage = useCallback((id: string, src: string, element: HTMLImageElement) => {
    imagesRef.current.set(id, { id, src, element, loaded: false });
    const observer = getObserver();
    if (observer) {
      observer.observe(element);
    }
  }, [getObserver]);

  const unregisterImage = useCallback((id: string) => {
    const entry = imagesRef.current.get(id);
    if (entry && observerRef.current) {
      observerRef.current.unobserve(entry.element);
    }
    imagesRef.current.delete(id);
  }, []);

  const clearAll = useCallback(() => {
    if (observerRef.current) {
      observerRef.current.disconnect();
    }
    imagesRef.current.clear();
  }, []);

  return { registerImage, unregisterImage, clearAll };
}

export function memoizeImageUrls(ids: string[], baseUrlFn: (id: string) => string): Map<string, string> {
  const cache = new Map<string, string>();
  for (const id of ids) {
    cache.set(id, baseUrlFn(id));
  }
  return cache;
}
