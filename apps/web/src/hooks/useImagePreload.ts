import { useEffect, useRef } from "react";

export interface PreloadOptions {
  priority?: boolean;
}

function loadImage(url: string, options: PreloadOptions = {}): HTMLImageElement {
  const img = new Image();
  img.decoding = "async";
  img.src = url;
  if (options.priority) {
    img.fetchPriority = "high";
  }
  img.referrerPolicy = "strict-origin-when-cross-origin";
  return img;
}

export function useImagePreload(urls: string[], options: PreloadOptions = {}) {
  const cacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  useEffect(() => {
    const cache = cacheRef.current;
    const wanted = new Set(urls);

    const priorityUrls = options.priority ? urls.slice(0, 3) : [];
    const regularUrls = options.priority ? urls.slice(3) : urls;

    for (const url of priorityUrls) {
      if (!cache.has(url)) {
        cache.set(url, loadImage(url, { priority: true }));
      }
    }

    for (const url of regularUrls) {
      if (!cache.has(url)) {
        const img = loadImage(url);
        img.fetchPriority = "low";
        cache.set(url, img);
      }
    }

    for (const url of [...cache.keys()]) {
      if (!wanted.has(url)) {
        cache.delete(url);
      }
    }
  }, [urls, options.priority]);
}

export function prefetchImages(urls: string[], delay = 500): () => void {
  const timeoutId = setTimeout(() => {
    for (const url of urls) {
      const link = document.createElement("link");
      link.rel = "prefetch";
      link.as = "image";
      link.href = url;
      document.head.appendChild(link);
    }
  }, delay);

  return () => clearTimeout(timeoutId);
}
