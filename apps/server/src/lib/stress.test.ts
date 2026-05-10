import test from "node:test";
import assert from "node:assert/strict";
import { dedupeCategories } from "./categories";
import { mapConcurrent } from "./async-pool";

test("stress: dedupeCategories handles large noisy input", () => {
  const input: string[] = [];
  for (let i = 0; i < 3000; i += 1) {
    input.push(` Tag ${i % 120} `);
    input.push(`tag ${i % 120}`);
    input.push("   ");
  }
  const out = dedupeCategories(input);
  assert.equal(out.length, 120);
});

test("stress: mapConcurrent processes large batches without dropping items", async () => {
  const input = Array.from({ length: 2000 }, (_, i) => i + 1);
  const out = await mapConcurrent(
    input,
    async (n) => {
      if (n % 17 === 0) await new Promise((r) => setTimeout(r, 1));
      return n * 3;
    },
    16,
  );
  assert.equal(out.length, input.length);
  assert.equal(out[0], 3);
  assert.equal(out[out.length - 1], 6000);
});
