import test from "node:test";
import assert from "node:assert/strict";
import { categoryEquals, dedupeCategories, normalizeCategory } from "./categories";

test("normalizeCategory trims and collapses whitespace", () => {
  assert.equal(normalizeCategory("  Marvel   Knights  "), "Marvel Knights");
});

test("categoryEquals ignores case but not accents", () => {
  assert.equal(categoryEquals("MARVEL", "marvel"), true);
  assert.equal(categoryEquals("Mangá", "Manga"), false);
});

test("dedupeCategories removes blanks and case-duplicates", () => {
  const out = dedupeCategories(["", " Marvel ", "marvel", "DC", "  ", "dc"]);
  assert.deepEqual(out, ["Marvel", "DC"]);
});
