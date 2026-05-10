export function computePreloadPages(
  currentPage: number,
  pageCount: number,
  preloadWindow: number,
): number[] {
  if (pageCount <= 0) return [];
  const ahead = Math.max(2, preloadWindow);
  const behind = Math.max(1, Math.floor(preloadWindow / 2));
  const order: number[] = [];
  for (let d = 1; d <= ahead; d += 1) order.push(d);
  for (let d = 1; d <= behind; d += 1) order.push(-d);
  const unique = new Set<number>();
  const pages: number[] = [];
  for (const delta of order) {
    const p = currentPage + delta;
    if (p < 0 || p >= pageCount) continue;
    if (unique.has(p)) continue;
    unique.add(p);
    pages.push(p);
  }
  return pages;
}
