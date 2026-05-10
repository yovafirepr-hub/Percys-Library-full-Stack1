import test from "node:test";
import assert from "node:assert/strict";
import { mapConcurrent, mapConcurrentSettled } from "./async-pool";

test("mapConcurrent preserves order under concurrency", async () => {
  const input = Array.from({ length: 40 }, (_, i) => i);
  const out = await mapConcurrent(
    input,
    async (n) => {
      await new Promise((r) => setTimeout(r, Math.floor(Math.random() * 5)));
      return n * 2;
    },
    6,
  );
  assert.deepEqual(out, input.map((n) => n * 2));
});

test("mapConcurrentSettled captures failures without throwing", async () => {
  const input = [1, 2, 3, 4, 5];
  const out = await mapConcurrentSettled(
    input,
    async (n) => {
      if (n === 3) throw new Error("boom");
      return n;
    },
    3,
  );
  assert.equal(out.length, input.length);
  assert.equal(out[2].status, "rejected");
  assert.equal(out[0].status, "fulfilled");
});
