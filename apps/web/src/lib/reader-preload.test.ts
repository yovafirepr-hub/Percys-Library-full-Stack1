import test from "node:test";
import assert from "node:assert/strict";
import { computePreloadPages } from "./reader-preload";

test("computePreloadPages prioritizes pages ahead", () => {
  const out = computePreloadPages(10, 100, 3);
  assert.deepEqual(out.slice(0, 3), [11, 12, 13]);
});

test("computePreloadPages clamps to boundaries", () => {
  const outStart = computePreloadPages(0, 5, 4);
  assert.deepEqual(outStart, [1, 2, 3, 4]);
  const outEnd = computePreloadPages(4, 5, 4);
  assert.ok(outEnd.every((p) => p >= 0 && p < 5));
});
