import { normalizeForSearch } from './search'

/** Readable, unique ASCII id derived from a name, e.g. "Łosoś z ryżem" -> "losos-z-ryzem". */
export function createSlugId(name: string, existingIds: readonly string[], fallback: string): string {
  const base =
    normalizeForSearch(name)
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || fallback
  let id = base
  for (let suffix = 2; existingIds.includes(id); suffix++) id = `${base}-${suffix}`
  return id
}
