import test from "node:test";
import assert from "node:assert/strict";
import { chooseImportConcurrency } from "./concurrency";

test("chooseImportConcurrency scales by batch size with sensible bounds", () => {
  const tiny = chooseImportConcurrency(2);
  const mid = chooseImportConcurrency(12);
  const large = chooseImportConcurrency(200);
  assert.ok(tiny >= 1 && tiny <= 16);
  assert.ok(mid >= tiny);
  assert.ok(large >= mid);
  assert.ok(large <= 16);
});
