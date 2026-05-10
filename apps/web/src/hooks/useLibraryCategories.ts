import { useMemo } from "react";
import type { ComicSummary } from "../lib/api";
import { categoryEquals, categoryKey, normalizeCategory } from "../lib/categories";

export interface CategoryFilter {
  value: string;
  label: string;
  count: number;
}

export function useSelectedTagsForRemoval(comics: ComicSummary[], selected: Set<string>): string[] {
  return useMemo(() => {
    if (selected.size === 0) return [];
    const values = new Map<string, string>();
    for (const c of comics) {
      if (!selected.has(c.id)) continue;
      if (c.category) {
        const v = normalizeCategory(c.category);
        if (v) values.set(categoryKey(v), v);
      }
      for (const t of c.categories) {
        const v = normalizeCategory(t);
        if (v) values.set(categoryKey(v), v);
      }
    }
    return Array.from(values.values()).sort((a, b) => a.localeCompare(b));
  }, [comics, selected]);
}

export function useCategoryFilters(comics: ComicSummary[]): CategoryFilter[] {
  return useMemo(() => {
    const rows = new Map<string, { key: string; label: string; count: number }>();
    for (const c of comics) {
      const tags = new Map<string, string>();
      if (c.category) {
        const v = normalizeCategory(c.category);
        if (v) tags.set(categoryKey(v), v);
      }
      for (const t of c.categories) {
        const v = normalizeCategory(t);
        if (v) tags.set(categoryKey(v), v);
      }
      for (const [key, t] of tags.entries()) {
        const row = rows.get(key);
        if (row) row.count += 1;
        else rows.set(key, { key: t, label: t, count: 1 });
      }
    }
    return Array.from(rows.values())
      .map((r) => ({ value: r.key, label: r.label, count: r.count }))
      .sort((a, b) => b.count - a.count);
  }, [comics]);
}

export function comicMatchesCategory(
  comic: ComicSummary,
  selectedCategory: string | null,
): boolean {
  if (!selectedCategory) return true;
  const inPrimary = !!comic.category && categoryEquals(comic.category, selectedCategory);
  const inTags = comic.categories.some((t) => categoryEquals(t, selectedCategory));
  return inPrimary || inTags;
}
