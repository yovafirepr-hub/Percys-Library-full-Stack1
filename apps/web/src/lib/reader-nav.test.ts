import test from "node:test";
import assert from "node:assert/strict";
import {
  clampReaderPage,
  computeMaxStartPage,
  nextReaderPage,
  prevReaderPage,
} from "./reader-nav";

test("computeMaxStartPage handles double spread even count", () => {
  assert.equal(computeMaxStartPage(10, true), 8);
  assert.equal(computeMaxStartPage(9, true), 8);
});

test("clampReaderPage aligns odd pages in double spread", () => {
  assert.equal(clampReaderPage(7, 8, true), 6);
  assert.equal(clampReaderPage(9, 8, true), 8);
});

test("stress: rapid next/prev navigation remains bounded", () => {
  const max = computeMaxStartPage(300, true);
  let p = 0;
  for (let i = 0; i < 5000; i += 1) p = nextReaderPage(p, max, true);
  assert.equal(p, max);
  for (let i = 0; i < 5000; i += 1) p = prevReaderPage(p, true);
  assert.equal(p, 0);
});
