import { describe, expect, it, vi } from 'vitest'
import { createFixtureState } from '../test/fixtures'
import {
  INVALID_STORAGE_KEY,
  loadState,
  parseStateJson,
  saveState,
  serializeState,
  STORAGE_KEY,
  type StorageLike,
} from './storage'

function memoryStorage(initial: Record<string, string> = {}): StorageLike & { data: Record<string, string> } {
  const data = { ...initial }
  return {
    data,
    getItem: (key) => data[key] ?? null,
    setItem: (key, value) => {
      data[key] = value
    },
    removeItem: (key) => {
      delete data[key]
    },
  }
}

describe('storage', () => {
  it('returns null when nothing is saved', () => {
    expect(loadState(memoryStorage())).toBeNull()
  })

  it('saves and restores the state including user changes', () => {
    const storage = memoryStorage()
    const state = createFixtureState()
    state.meals[0]!.ingredients[0]!.quantity = 70
    state.meals[0]!.ingredients.at(-1)!.selectedProductId = 'milk-b'
    state.ui.expandedCategoryIds = ['snacks']

    expect(saveState(state, storage)).toBe(true)
    expect(loadState(storage)).toEqual(state)
  })

  it('backs up and ignores invalid saved data', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const storage = memoryStorage({ [STORAGE_KEY]: '{"schemaVersion":1,"products":"broken"' })
    expect(loadState(storage)).toBeNull()
    expect(storage.data[INVALID_STORAGE_KEY]).toBe('{"schemaVersion":1,"products":"broken"')
  })

  it('reports failures when the browser refuses to save', () => {
    const storage = memoryStorage()
    storage.setItem = () => {
      throw new Error('QuotaExceededError')
    }
    expect(saveState(createFixtureState(), storage)).toBe(false)
  })

  it('does not throw when storage is unavailable', () => {
    const storage = memoryStorage()
    storage.getItem = () => {
      throw new Error('SecurityError')
    }
    expect(loadState(storage)).toBeNull()
  })
})

describe('export / import format', () => {
  it('round-trips the exported JSON', () => {
    const state = createFixtureState()
    expect(parseStateJson(serializeState(state))).toEqual({ ok: true, state })
  })

  it('rejects text that is not JSON', () => {
    expect(parseStateJson('not json')).toEqual({ ok: false, errors: ['Plik nie jest poprawnym plikiem JSON.'] })
  })
})
