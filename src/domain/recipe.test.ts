import { describe, expect, it } from 'vitest'
import { indexProducts, mealServingTotals } from './nutrition'
import { createMealFromRecipe, validateRecipe, type RecipeInput } from './recipe'
import type { Product } from './types'

const product = (id: string, kcal: number, unit: 'g' | 'ml' = 'g'): Product => ({
  id,
  name: id,
  unit,
  per100: { kcal, protein: 10, carbs: 10, fat: 1 },
})
const products = indexProducts([
  product('turkey', 110),
  product('rice', 350),
  product('tomato-sauce', 40),
  product('corn', 80),
])

const recipe = (overrides: Partial<RecipeInput> = {}): RecipeInput => ({
  name: 'Indyk z ryżem',
  categoryId: 'lunch',
  servings: 3,
  ingredients: [
    { productId: 'turkey', totalQuantity: 300 },
    { productId: 'rice', totalQuantity: 150 },
    { productId: 'tomato-sauce', totalQuantity: 450 },
    { productId: 'corn', totalQuantity: 150 },
  ],
  ...overrides,
})

describe('createMealFromRecipe', () => {
  it('keeps whole-recipe quantities and stores the serving count', () => {
    const result = createMealFromRecipe(recipe(), products, [])
    expect(result.ok).toBe(true)
    if (!result.ok) return

    expect(result.meal.id).toBe('indyk-z-ryzem')
    expect(result.meal.name).toBe('Indyk z ryżem')
    expect(result.meal.categoryId).toBe('lunch')
    expect(result.meal.servings).toBe(3)
    expect(result.meal.ingredients.map((i) => [i.selectedProductId, i.quantity])).toEqual([
      ['turkey', 300],
      ['rice', 150],
      ['tomato-sauce', 450],
      ['corn', 150],
    ])
  })

  it('results in nutrition and weight divided per serving', () => {
    const result = createMealFromRecipe(recipe(), products, [])
    if (!result.ok) throw new Error('expected a valid recipe')
    const totals = mealServingTotals(result.meal, products)
    // Whole recipe: 300 g * 110 + 150 g * 350 + 450 g * 40 + 150 g * 80 (per 100 g) = 330 + 525 + 180 + 120
    expect(totals.whole.nutrition.kcal).toBeCloseTo(1155, 10)
    expect(totals.whole.weight).toBe(1050)
    expect(totals.perServing.nutrition.kcal).toBeCloseTo(385, 10)
    expect(totals.perServing.weight).toBeCloseTo(350, 10)
  })

  it('supports decimal serving counts and quantities', () => {
    const result = createMealFromRecipe(
      recipe({ servings: 2.5, ingredients: [{ productId: 'rice', totalQuantity: 33.3 }] }),
      products,
      [],
    )
    if (!result.ok) throw new Error('expected a valid recipe')
    expect(result.meal.servings).toBe(2.5)
    expect(result.meal.ingredients[0]!.quantity).toBe(33.3)
    expect(mealServingTotals(result.meal, products).perServing.weight).toBeCloseTo(13.32, 10)
  })

  it('creates single-serving meals without a serving count', () => {
    const result = createMealFromRecipe(
      recipe({ servings: 1, ingredients: [{ productId: 'rice', totalQuantity: 50 }] }),
      products,
      [],
    )
    if (!result.ok) throw new Error('expected a valid recipe')
    expect('servings' in result.meal).toBe(false)
    expect(result.meal.ingredients[0]!.quantity).toBe(50)
  })

  it('creates unique meal and ingredient ids', () => {
    const result = createMealFromRecipe(
      recipe({
        ingredients: [
          { productId: 'rice', totalQuantity: 30 },
          { productId: 'rice', totalQuantity: 60 },
        ],
      }),
      products,
      ['indyk-z-ryzem'],
    )
    if (!result.ok) throw new Error('expected a valid recipe')
    expect(result.meal.id).toBe('indyk-z-ryzem-2')
    expect(result.meal.ingredients.map((i) => i.id)).toEqual(['rice', 'rice-2'])
  })

  it('returns errors instead of a meal for invalid input', () => {
    expect(createMealFromRecipe(recipe({ servings: 0 }), products, [])).toEqual({
      ok: false,
      errors: ['Liczba porcji musi być liczbą większą od zera.'],
    })
  })
})

describe('validateRecipe', () => {
  it('accepts a valid recipe', () => {
    expect(validateRecipe(recipe(), products)).toEqual([])
  })

  it('requires a name, positive servings and at least one ingredient', () => {
    expect(validateRecipe(recipe({ name: '  ', servings: -2, ingredients: [] }), products)).toEqual([
      'Podaj nazwę posiłku.',
      'Liczba porcji musi być liczbą większą od zera.',
      'Dodaj co najmniej jeden składnik.',
    ])
  })

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])('rejects serving count %s', (servings) => {
    expect(validateRecipe(recipe({ servings }), products)).toEqual(['Liczba porcji musi być liczbą większą od zera.'])
  })

  it('rejects unknown products and invalid quantities', () => {
    const errors = validateRecipe(
      recipe({
        ingredients: [
          { productId: '', totalQuantity: 100 },
          { productId: 'rice', totalQuantity: -5 },
          { productId: 'corn', totalQuantity: Number.NaN },
        ],
      }),
      products,
    )
    expect(errors).toEqual([
      'Składnik nr 1: wybierz produkt.',
      'Składnik nr 2: podaj prawidłową ilość.',
      'Składnik nr 3: podaj prawidłową ilość.',
    ])
  })
})
