import type { AppState } from '../domain/types'
import { validateAppState, type ValidationResult } from '../domain/validation'

/**
 * localStorage persistence and JSON backup format.
 * Storage is injectable so this module can be tested without a browser.
 */

export const STORAGE_KEY = 'macroboard.state'
/** Unreadable saved data is moved here instead of being silently overwritten. */
export const INVALID_STORAGE_KEY = 'macroboard.state.invalid'

export type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

const browserStorage = (): StorageLike => window.localStorage

export function serializeState(state: AppState): string {
  return JSON.stringify(state, null, 2)
}

export function parseStateJson(text: string): ValidationResult {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return { ok: false, errors: ['Plik nie jest poprawnym plikiem JSON.'] }
  }
  return validateAppState(data)
}

/** Returns the saved state, or null if there is none or it cannot be used. */
export function loadState(storage: StorageLike = browserStorage()): AppState | null {
  let raw: string | null
  try {
    raw = storage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
  if (raw === null) return null

  const result = parseStateJson(raw)
  if (result.ok) return result.state

  console.warn('MakroLaser: saved configuration is invalid and was not loaded.', result.errors)
  try {
    storage.setItem(INVALID_STORAGE_KEY, raw)
  } catch {
    // Backup is best effort only.
  }
  return null
}

/** Returns false if the browser refused to save (e.g. storage disabled or full). */
export function saveState(state: AppState, storage: StorageLike = browserStorage()): boolean {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}
