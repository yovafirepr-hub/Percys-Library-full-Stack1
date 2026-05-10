import { memo, useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import { api } from "../../lib/api";
import { computeThumbnailWindow, computeThumbScrollTarget } from "../../lib/thumbnail-strip";

interface Props {
  comicId: string;
  pageCount: number;
  current: number;
  rtl: boolean;
  onSelect: (n: number) => void;
}

const STRIP_PADDING_X = 12; // px-3
const THUMB_STRIDE = 62; // thumb width + horizontal gap estimate
const OVERSCAN_ITEMS = 10;

export const ThumbnailStrip = memo(function ThumbnailStrip({
  comicId,
  pageCount,
  current,
  rtl,
  onSelect,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const lastProgrammaticScrollRef = useRef<number>(-1);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onScroll = () => {
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        setScrollLeft(el.scrollLeft);
      });
    };
    const onResize = () => setViewportWidth(el.clientWidth);
    onResize();
    onScroll();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  // Keep current thumb in view without requiring all thumbs to be mounted.
  useEffect(() => {
    const el = containerRef.current;
    if (!el || current < 0 || current >= pageCount) return;
    const nextLeft = computeThumbScrollTarget(
      current,
      pageCount,
      rtl,
      el.clientWidth,
      THUMB_STRIDE,
      STRIP_PADDING_X,
    );
    if (Math.abs(lastProgrammaticScrollRef.current - nextLeft) < 2) return;
    lastProgrammaticScrollRef.current = nextLeft;
    el.scrollTo({ left: nextLeft, behavior: "smooth" });
  }, [current, pageCount, rtl]);

  const ordered = useMemo(() => {
    return rtl
      ? Array.from({ length: pageCount }, (_, i) => pageCount - 1 - i)
      : Array.from({ length: pageCount }, (_, i) => i);
  }, [pageCount, rtl]);

  const windowed = computeThumbnailWindow({
    pageCount,
    scrollLeft,
    viewportWidth,
    thumbStride: THUMB_STRIDE,
    overscanItems: OVERSCAN_ITEMS,
  });
  const { start, end, offsetLeft, rightSpacer } = windowed;
  const visibleItems = ordered.slice(start, end + 1);

  if (pageCount <= 0) return null;

  return (
    <div
      ref={containerRef}
      className="reader-overlay flex h-24 gap-1.5 overflow-x-auto overflow-y-hidden bg-ink-900/80 px-3 py-2 backdrop-blur-md"
      style={{ direction: "ltr" }}
    >
      <div style={{ width: offsetLeft, flex: "0 0 auto" }} aria-hidden />
      {visibleItems.map((i) => (
        <button
          key={i}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(i);
          }}
          className={clsx(
            "relative h-full aspect-[2/3] flex-shrink-0 overflow-hidden rounded-md ring-1 transition",
            current === i ? "ring-accent ring-2" : "ring-ink-700/60 opacity-70 hover:opacity-100",
          )}
        >
          <img
            src={api.thumbUrl(comicId, i)}
            alt={`Página ${i + 1}`}
            className="h-full w-full object-cover"
            loading="lazy"
            decoding="async"
          />
          <span className="absolute bottom-0.5 right-1 rounded bg-black/60 px-1 text-[10px]">
            {i + 1}
          </span>
        </button>
      ))}
      <div style={{ width: rightSpacer, flex: "0 0 auto" }} aria-hidden />
    </div>
  );
});
