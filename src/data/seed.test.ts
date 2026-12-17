import { describe, expect, it } from 'vitest'
import { findMealReferenceProblems } from '../domain/integrity'
import { CATEGORY_IDS, validateAppState } from '../domain/validation'
import { categories, createInitialState, getSeedMeal } from './seed'

/**
 * Generic checks of the seed JSON files (products.json, meals.json, categories.json).
 * They never refer to specific meals, products or quantities, so the data can be
 * edited freely: a failure here means the data itself is broken.
 * Run only these checks with: npx vitest run src/data
 */
describe('seed data', () => {
  const state = createInitialState()

  it('contains at least one product and one meal', () => {
    expect(state.products.length).toBeGreaterThan(0)
    expect(state.meals.length).toBeGreaterThan(0)
  })

  it('passes import validation unchanged (no unknown fields, no stray whitespace)', () => {
    const result = validateAppState(JSON.parse(JSON.stringify(state)))
    if (!result.ok) expect(result.errors).toEqual([])
    expect(result).toEqual({ ok: true, state })
  })

  it('has unique ids and valid references between meals and products', () => {
    expect(findMealReferenceProblems(state.meals, state.products)).toEqual([])
  })

  it('defines exactly the supported categories', () => {
    expect(categories.map((c) => c.id).sort()).toEqual([...CATEGORY_IDS].sort())
  })

  it('selects the default product initially', () => {
    const problems = state.meals.flatMap((meal) =>
      meal.ingredients
        .filter((i) => i.selectedProductId !== i.defaultProductId)
        .map((i) => `${meal.id}/${i.id}: selected "${i.selectedProductId}" ≠ default "${i.defaultProductId}"`),
    )
    expect(problems).toEqual([])
  })
})

describe('seed copies', () => {
  it('createInitialState returns independent copies', () => {
    const original = createInitialState()
    const a = createInitialState()
    a.meals[0]!.ingredients[0]!.quantity = 999
    a.products[0]!.per100.kcal = 999
    expect(createInitialState()).toEqual(original)
  })

  it('getSeedMeal returns the original meal as an independent copy', () => {
    const mealId = createInitialState().meals[0]!.id
    const original = getSeedMeal(mealId)!
    const copy = getSeedMeal(mealId)!
    copy.ingredients[0]!.quantity = 999
    expect(getSeedMeal(mealId)).toEqual(original)
    expect(getSeedMeal('does-not-exist')).toBeUndefined()
  })
})
