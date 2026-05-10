export function computeMaxStartPage(pageCount: number, isDoubleSpread: boolean): number {
  if (pageCount <= 0) return 0;
  if (isDoubleSpread && pageCount % 2 === 0) return Math.max(0, pageCount - 2);
  return Math.max(0, pageCount - 1);
}

export function clampReaderPage(page: number, maxStartPage: number, isDoubleSpread: boolean): number {
  let target = Math.max(0, Math.min(page, maxStartPage));
  if (isDoubleSpread && target % 2 !== 0) target = Math.max(0, target - 1);
  return target;
}

export function nextReaderPage(page: number, maxStartPage: number, isDoubleSpread: boolean): number {
  const step = isDoubleSpread ? 2 : 1;
  return Math.min(page + step, maxStartPage);
}

export function prevReaderPage(page: number, isDoubleSpread: boolean): number {
  const step = isDoubleSpread ? 2 : 1;
  return Math.max(page - step, 0);
}
