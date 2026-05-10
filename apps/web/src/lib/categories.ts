export function normalizeCategory(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export function categoryEquals(a: string, b: string): boolean {
  return a.localeCompare(b, undefined, { sensitivity: "accent" }) === 0;
}

export function categoryKey(value: string): string {
  return normalizeCategory(value).toLocaleLowerCase();
}
