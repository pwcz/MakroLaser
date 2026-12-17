/**
 * Parsing and stepping of ingredient quantities entered by the user.
 */

/** Parses user input such as "50", "12.5" or "12,5". Returns null for invalid or empty input. */
export function parseQuantity(input: string): number | null {
  const normalized = input.trim().replace(',', '.')
  if (!/^(\d+\.?\d*|\.\d+)$/.test(normalized)) return null
  const value = Number(normalized)
  return Number.isFinite(value) ? value : null
}

/** Adds or subtracts one step; never goes below 0 and avoids floating point drift (e.g. 0.30000000000000004). */
export function stepQuantity(quantity: number, step: number, direction: 1 | -1): number {
  const next = quantity + step * direction
  return Math.max(0, Math.round(next * 1000) / 1000)
}
