import { mapConcurrent } from "../lib/async-pool";
import { dedupeCategories } from "../lib/categories";

function nowMs(): number {
  const [s, ns] = process.hrtime();
  return s * 1000 + ns / 1e6;
}

async function benchConcurrentRegister(total: number, concurrency: number): Promise<number> {
  const jobs = Array.from({ length: total }, (_, i) => i);
  const start = nowMs();
  await mapConcurrent(
    jobs,
    async (i) => {
      // Simulated mixed workload (I/O + CPU-ish tiny processing)
      const spin = (i % 7) + 1;
      let v = 0;
      for (let j = 0; j < spin * 400; j += 1) v += j;
      if (i % 11 === 0) await new Promise((r) => setTimeout(r, 1));
      return v;
    },
    concurrency,
  );
  return nowMs() - start;
}

function benchCategories(total: number): number {
  const values: string[] = [];
  for (let i = 0; i < total; i += 1) {
    values.push(` Tag ${i % 500} `);
    values.push(`tag ${i % 500}`);
    values.push("  ");
  }
  const start = nowMs();
  const out = dedupeCategories(values);
  const elapsed = nowMs() - start;
  if (out.length !== 500) {
    throw new Error(`unexpected dedupe size: ${out.length}`);
  }
  return elapsed;
}

async function main() {
  const total = 3000;
  const levels = [2, 4, 6, 8, 12, 16];
  console.log(`\n[bench] simulated import/register workload (${total} jobs)\n`);
  for (const c of levels) {
    const ms = await benchConcurrentRegister(total, c);
    console.log(`concurrency=${String(c).padStart(2, " ")} -> ${ms.toFixed(1)}ms`);
  }
  const catMs = benchCategories(10_000);
  console.log(`\n[bench] category dedupe 10k groups -> ${catMs.toFixed(1)}ms`);
}

void main().catch((err) => {
  console.error(err);
  process.exit(1);
});
