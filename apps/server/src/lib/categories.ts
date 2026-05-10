export function normalizeCategory(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export function categoryEquals(a: string, b: string): boolean {
  return a.localeCompare(b, undefined, { sensitivity: "accent" }) === 0;
}

export function categoryKey(value: string): string {
  return normalizeCategory(value).toLocaleLowerCase();
}

export function dedupeCategories(values: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of values) {
    const v = normalizeCategory(raw);
    if (!v) continue;
    const key = categoryKey(v);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(v);
  }
  return out;
}
