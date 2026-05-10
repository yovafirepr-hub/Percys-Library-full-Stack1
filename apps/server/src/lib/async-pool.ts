export async function mapConcurrent<T, R>(
  items: T[],
  worker: (item: T, index: number) => Promise<R>,
  concurrency = 8,
): Promise<R[]> {
  if (items.length === 0) return [];
  const max = Math.max(1, Math.floor(concurrency));
  const out = new Array<R>(items.length);
  let cursor = 0;
  async function run() {
    while (true) { // eslint-disable-line no-constant-condition
      const i = cursor;
      cursor += 1;
      if (i >= items.length) return;
      out[i] = await worker(items[i], i);
    }
  }
  const workers = Array.from({ length: Math.min(max, items.length) }, () => run());
  await Promise.all(workers);
  return out;
}

export async function mapConcurrentSettled<T, R>(
  items: T[],
  worker: (item: T, index: number) => Promise<R>,
  concurrency = 8,
): Promise<PromiseSettledResult<R>[]> {
  return mapConcurrent(
    items,
    async (item, i) => {
      try {
        const value = await worker(item, i);
        return { status: "fulfilled", value } as PromiseFulfilledResult<R>;
      } catch (reason) {
        return { status: "rejected", reason } as PromiseRejectedResult;
      }
    },
    concurrency,
  );
}
