import test from "node:test";
import assert from "node:assert/strict";
import { computeThumbnailWindow, computeThumbScrollTarget } from "./thumbnail-strip";

test("computeThumbnailWindow handles empty list", () => {
  const w = computeThumbnailWindow({
    pageCount: 0,
    scrollLeft: 0,
    viewportWidth: 300,
    thumbStride: 62,
    overscanItems: 10,
  });
  assert.deepEqual(w, { start: 0, end: -1, offsetLeft: 0, rightSpacer: 0 });
});

test("computeThumbnailWindow keeps bounds for large strips", () => {
  const w = computeThumbnailWindow({
    pageCount: 5000,
    scrollLeft: 120_000,
    viewportWidth: 1100,
    thumbStride: 62,
    overscanItems: 10,
  });
  assert.ok(w.start >= 0);
  assert.ok(w.end < 5000);
  assert.ok(w.end >= w.start);
  assert.ok(w.rightSpacer >= 0);
});

test("computeThumbScrollTarget mirrors direction in rtl", () => {
  const ltr = computeThumbScrollTarget(10, 100, false, 800, 62, 12);
  const rtl = computeThumbScrollTarget(10, 100, true, 800, 62, 12);
  assert.ok(rtl > ltr);
});
