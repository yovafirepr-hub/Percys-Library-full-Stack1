export interface ThumbnailWindowInput {
  pageCount: number;
  scrollLeft: number;
  viewportWidth: number;
  thumbStride: number;
  overscanItems: number;
}

export interface ThumbnailWindow {
  start: number;
  end: number;
  offsetLeft: number;
  rightSpacer: number;
}

export function computeThumbnailWindow(input: ThumbnailWindowInput): ThumbnailWindow {
  const { pageCount, scrollLeft, viewportWidth, thumbStride, overscanItems } = input;
  if (pageCount <= 0) return { start: 0, end: -1, offsetLeft: 0, rightSpacer: 0 };
  const totalTrackWidth = pageCount * thumbStride;
  const start = Math.max(0, Math.floor((scrollLeft - overscanItems * thumbStride) / thumbStride));
  const end = Math.min(
    pageCount - 1,
    Math.ceil((scrollLeft + viewportWidth + overscanItems * thumbStride) / thumbStride),
  );
  const visibleCount = Math.max(0, end - start + 1);
  const offsetLeft = start * thumbStride;
  const rightSpacer = Math.max(0, totalTrackWidth - offsetLeft - visibleCount * thumbStride);
  return { start, end, offsetLeft, rightSpacer };
}

export function computeThumbScrollTarget(
  current: number,
  pageCount: number,
  rtl: boolean,
  clientWidth: number,
  thumbStride: number,
  stripPaddingX: number,
): number {
  if (current < 0 || current >= pageCount || clientWidth <= 0) return 0;
  const visualIndex = rtl ? pageCount - 1 - current : current;
  const targetCenter = stripPaddingX + visualIndex * thumbStride + thumbStride / 2;
  return Math.max(0, targetCenter - clientWidth / 2);
}
