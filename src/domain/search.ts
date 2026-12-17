import type { Meal } from './types'

/**
 * Client-side meal search, insensitive to case and Polish diacritics.
 */

const SPECIAL_FOLDS: Record<string, string> = { ł: 'l' } // not decomposed by NFD

function foldChar(char: string): string {
  const lower = char.toLowerCase()
  const folded = SPECIAL_FOLDS[lower] ?? lower.normalize('NFD').replace(/\p{M}/gu, '')
  // Keep a 1:1 character mapping so match positions map back onto the original text.
  if (folded.length === 1) return folded
  return lower.length === 1 ? lower : char
}

/** Lowercases and strips diacritics; the result has the same length as the input. */
export function normalizeForSearch(text: string): string {
  let result = ''
  for (let i = 0; i < text.length; i++) result += foldChar(text.charAt(i))
  return result
}

export function searchMeals<T extends Pick<Meal, 'name'>>(meals: readonly T[], query: string): T[] {
  const needle = normalizeForSearch(query.trim())
  if (!needle) return [...meals]
  return meals.filter((meal) => normalizeForSearch(meal.name).includes(needle))
}

export interface TextSegment {
  text: string
  match: boolean
}

/** Splits text into matching / non-matching segments for highlighting (no v-html needed). */
export function highlightSegments(text: string, query: string): TextSegment[] {
  const needle = normalizeForSearch(query.trim())
  if (!needle) return [{ text, match: false }]

  const haystack = normalizeForSearch(text)
  const segments: TextSegment[] = []
  let position = 0
  let index = haystack.indexOf(needle)

  while (index !== -1) {
    if (index > position) segments.push({ text: text.slice(position, index), match: false })
    segments.push({ text: text.slice(index, index + needle.length), match: true })
    position = index + needle.length
    index = haystack.indexOf(needle, position)
  }
  if (position < text.length) segments.push({ text: text.slice(position), match: false })

  return segments
}
