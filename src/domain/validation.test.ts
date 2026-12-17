import { describe, expect, it } from 'vitest'
import { createFixtureState } from '../test/fixtures'
import { validateAppState } from './validation'

/** Deep copy as plain JSON data, like an imported file. */
const asJson = (value: unknown): Record<string, any> => JSON.parse(JSON.stringify(value))

describe('validateAppState', () => {
  it('accepts a valid state and survives a JSON round trip unchanged', () => {
    const state = createFixtureState()
    const result = validateAppState(asJson(state))
    expect(result).toEqual({ ok: true, state })
  })

  it('keeps custom products and optional fields', () => {
    const data = asJson(createFixtureState())
    data.products.push({ id: 'x', name: 'X', unit: 'g', per100: { kcal: 1, protein: 0, carbs: 0, fat: 0 }, isCustom: true })
    const result = validateAppState(data)
    expect(result.ok && result.state.products.at(-1)).toEqual(data.products.at(-1))
  })

  it('keeps a valid serving count', () => {
    const data = asJson(createFixtureState())
    data.meals[0].servings = 2.5
    const result = validateAppState(data)
    expect(result.ok && result.state.meals[0]!.servings).toBe(2.5)
  })

  it('drops unknown fields', () => {
    const data = asJson(createFixtureState())
    data.extra = 'x'
    data.products[0].extra = 'x'
    const result = validateAppState(data)
    expect(result.ok).toBe(true)
    expect(result.ok && 'extra' in result.state).toBe(false)
    expect(result.ok && 'extra' in result.state.products[0]!).toBe(false)
  })

  it.each([null, 'text', 42, []])('rejects non-object input: %j', (input) => {
    expect(validateAppState(input).ok).toBe(false)
  })

  it('rejects an unsupported schema version', () => {
    const data = asJson(createFixtureState())
    data.schemaVersion = 2
    expect(validateAppState(data).ok).toBe(false)
  })

  it('rejects invalid products', () => {
    const cases: Array<(d: Record<string, any>) => void> = [
      (d) => (d.products[0].unit = 'kg'),
      (d) => (d.products[0].per100.kcal = -1),
      (d) => (d.products[0].per100.fat = '5'),
      (d) => (d.products[0].name = ' '),
      (d) => delete d.products[0].per100,
    ]
    for (const mutate of cases) {
      const data = asJson(createFixtureState())
      mutate(data)
      expect(validateAppState(data).ok).toBe(false)
    }
  })

  it('rejects invalid meals and ingredients', () => {
    const cases: Array<(d: Record<string, any>) => void> = [
      (d) => (d.meals[0].categoryId = 'brunch'),
      (d) => (d.meals[0].servings = 0),
      (d) => (d.meals[0].servings = '3'),
      (d) => (d.meals[0].ingredients[0].quantity = -5),
      (d) => (d.meals[0].ingredients[0].step = 0),
      (d) => (d.meals[0].ingredients[0].productIds = 'oat-flakes'),
    ]
    for (const mutate of cases) {
      const data = asJson(createFixtureState())
      mutate(data)
      expect(validateAppState(data).ok).toBe(false)
    }
  })

  it('rejects broken references between meals and products', () => {
    const data = asJson(createFixtureState())
    data.products = data.products.filter((p: { id: string }) => p.id !== 'milk-b')
    const result = validateAppState(data)
    expect(result.ok).toBe(false)
    expect(!result.ok && result.errors.join(' ')).toContain('milk-b')
  })

  it('repairs invalid UI state instead of rejecting the file', () => {
    const data = asJson(createFixtureState())
    data.ui = { expandedCategoryIds: ['lunch', 'nope', 'lunch'] }
    const result = validateAppState(data)
    expect(result.ok && result.state.ui.expandedCategoryIds).toEqual(['lunch'])

    delete data.ui
    const withoutUi = validateAppState(data)
    expect(withoutUi.ok && withoutUi.state.ui.expandedCategoryIds).toEqual([])
  })
})
