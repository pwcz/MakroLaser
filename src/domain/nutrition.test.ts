import { describe, expect, it } from 'vitest'
import {
  indexProducts,
  ingredientNutrition,
  mealServingTotals,
  mealTotals,
  nutritionForQuantity,
  scaleNutrition,
  sumNutrition,
  ZERO_NUTRITION,
} from './nutrition'
import type { Meal, MealIngredient, NutritionValues, Product } from './types'

const oats: Product = { id: 'oats', name: 'Oats', unit: 'g', per100: { kcal: 372, protein: 13, carbs: 60, fat: 7 } }
const milkA: Product = { id: 'milk-a', name: 'Milk A', unit: 'ml', per100: { kcal: 14, protein: 0.5, carbs: 0.2, fat: 1.2 } }
const milkB: Product = { id: 'milk-b', name: 'Milk B', unit: 'ml', per100: { kcal: 46, protein: 1, carbs: 6.7, fat: 1.5 } }
const products = indexProducts([oats, milkA, milkB])

function ingredient(overrides: Partial<MealIngredient> & Pick<MealIngredient, 'id' | 'selectedProductId' | 'quantity'>): MealIngredient {
  return {
    name: overrides.id,
    productIds: [overrides.selectedProductId],
    defaultProductId: overrides.selectedProductId,
    ...overrides,
  }
}

function expectNutrition(actual: NutritionValues | null, expected: NutritionValues): void {
  expect(actual).not.toBeNull()
  expect(actual!.kcal).toBeCloseTo(expected.kcal, 10)
  expect(actual!.protein).toBeCloseTo(expected.protein, 10)
  expect(actual!.carbs).toBeCloseTo(expected.carbs, 10)
  expect(actual!.fat).toBeCloseTo(expected.fat, 10)
}

describe('nutritionForQuantity', () => {
  it('returns per-100 values for 100 units', () => {
    expectNutrition(nutritionForQuantity(oats.per100, 100), oats.per100)
  })

  it('scales linearly with quantity', () => {
    expectNutrition(nutritionForQuantity(oats.per100, 50), { kcal: 186, protein: 6.5, carbs: 30, fat: 3.5 })
    expectNutrition(nutritionForQuantity(oats.per100, 70), { kcal: 260.4, protein: 9.1, carbs: 42, fat: 4.9 })
    expectNutrition(nutritionForQuantity(oats.per100, 250), { kcal: 930, protein: 32.5, carbs: 150, fat: 17.5 })
  })

  it('handles decimal quantities', () => {
    expectNutrition(nutritionForQuantity(oats.per100, 12.5), { kcal: 46.5, protein: 1.625, carbs: 7.5, fat: 0.875 })
    expectNutrition(nutritionForQuantity(milkA.per100, 0.1), { kcal: 0.014, protein: 0.0005, carbs: 0.0002, fat: 0.0012 })
  })

  it('returns zero for zero quantity', () => {
    expect(nutritionForQuantity(oats.per100, 0)).toEqual(ZERO_NUTRITION)
  })

  it('treats negative and non-numeric quantities as zero', () => {
    expect(nutritionForQuantity(oats.per100, -10)).toEqual(ZERO_NUTRITION)
    expect(nutritionForQuantity(oats.per100, Number.NaN)).toEqual(ZERO_NUTRITION)
    expect(nutritionForQuantity(oats.per100, Number.POSITIVE_INFINITY)).toEqual(ZERO_NUTRITION)
  })
})

describe('sumNutrition', () => {
  it('returns zero for an empty list', () => {
    expect(sumNutrition([])).toEqual(ZERO_NUTRITION)
  })

  it('adds all values', () => {
    expectNutrition(
      sumNutrition([
        { kcal: 1, protein: 2, carbs: 3, fat: 4 },
        { kcal: 10, protein: 20, carbs: 30, fat: 40 },
      ]),
      { kcal: 11, protein: 22, carbs: 33, fat: 44 },
    )
  })

  it('does not mutate the shared zero constant', () => {
    sumNutrition([{ kcal: 5, protein: 5, carbs: 5, fat: 5 }])
    expect(ZERO_NUTRITION).toEqual({ kcal: 0, protein: 0, carbs: 0, fat: 0 })
  })
})

describe('ingredientNutrition', () => {
  it('uses the selected product', () => {
    const milk = ingredient({ id: 'milk', productIds: ['milk-a', 'milk-b'], selectedProductId: 'milk-a', quantity: 250 })
    expectNutrition(ingredientNutrition(milk, products), { kcal: 35, protein: 1.25, carbs: 0.5, fat: 3 })
  })

  it('recalculates on product substitution while keeping the quantity', () => {
    const milk = ingredient({ id: 'milk', productIds: ['milk-a', 'milk-b'], selectedProductId: 'milk-a', quantity: 250 })
    const substituted: MealIngredient = { ...milk, selectedProductId: 'milk-b' }

    expect(substituted.quantity).toBe(250)
    expectNutrition(ingredientNutrition(substituted, products), { kcal: 115, protein: 2.5, carbs: 16.75, fat: 3.75 })
  })

  it('returns null when the selected product does not exist', () => {
    expect(ingredientNutrition(ingredient({ id: 'x', selectedProductId: 'missing', quantity: 10 }), products)).toBeNull()
  })
})

describe('mealTotals', () => {
  const meal: Meal = {
    id: 'oatmeal',
    name: 'Oatmeal',
    categoryId: 'breakfast',
    ingredients: [
      ingredient({ id: 'oats', selectedProductId: 'oats', quantity: 50 }),
      ingredient({ id: 'milk', productIds: ['milk-a', 'milk-b'], selectedProductId: 'milk-a', quantity: 250 }),
    ],
  }

  it('sums ingredient nutrition and weight (ml counted as g)', () => {
    const totals = mealTotals(meal, products)
    expectNutrition(totals.nutrition, { kcal: 221, protein: 7.75, carbs: 30.5, fat: 6.5 })
    expect(totals.weight).toBe(300)
    expect(totals.missingIngredientIds).toEqual([])
  })

  it('reflects changed quantities', () => {
    const changed: Meal = {
      ...meal,
      ingredients: meal.ingredients.map((i) => (i.id === 'oats' ? { ...i, quantity: 70 } : i)),
    }
    const totals = mealTotals(changed, products)
    expectNutrition(totals.nutrition, { kcal: 295.4, protein: 10.35, carbs: 42.5, fat: 7.9 })
    expect(totals.weight).toBe(320)
  })

  it('reflects product substitutions', () => {
    const changed: Meal = {
      ...meal,
      ingredients: meal.ingredients.map((i) => (i.id === 'milk' ? { ...i, selectedProductId: 'milk-b' } : i)),
    }
    const totals = mealTotals(changed, products)
    expectNutrition(totals.nutrition, { kcal: 301, protein: 9, carbs: 46.75, fat: 7.25 })
    expect(totals.weight).toBe(300)
  })

  it('handles zero quantities', () => {
    const zeroed: Meal = { ...meal, ingredients: meal.ingredients.map((i) => ({ ...i, quantity: 0 })) }
    const totals = mealTotals(zeroed, products)
    expect(totals.nutrition).toEqual(ZERO_NUTRITION)
    expect(totals.weight).toBe(0)
  })

  it('handles decimal quantities', () => {
    const decimal: Meal = {
      ...meal,
      ingredients: meal.ingredients.map((i) => ({ ...i, quantity: i.id === 'oats' ? 0.1 : 0.2 })),
    }
    const totals = mealTotals(decimal, products)
    expectNutrition(totals.nutrition, { kcal: 0.4, protein: 0.014, carbs: 0.0604, fat: 0.0094 })
    expect(totals.weight).toBeCloseTo(0.3, 10)
  })

  it('returns zero for a meal without ingredients', () => {
    const totals = mealTotals({ ...meal, ingredients: [] }, products)
    expect(totals.nutrition).toEqual(ZERO_NUTRITION)
    expect(totals.weight).toBe(0)
  })

  it('reports ingredients with a missing product and still counts their weight', () => {
    const broken: Meal = {
      ...meal,
      ingredients: [...meal.ingredients, ingredient({ id: 'ghost', selectedProductId: 'missing', quantity: 30 })],
    }
    const totals = mealTotals(broken, products)
    expectNutrition(totals.nutrition, { kcal: 221, protein: 7.75, carbs: 30.5, fat: 6.5 })
    expect(totals.weight).toBe(330)
    expect(totals.missingIngredientIds).toEqual(['ghost'])
  })
})

describe('scaleNutrition', () => {
  it('multiplies every value by the factor', () => {
    expectNutrition(scaleNutrition({ kcal: 300, protein: 30, carbs: 15, fat: 6 }, 1 / 3), {
      kcal: 100,
      protein: 10,
      carbs: 5,
      fat: 2,
    })
  })
})

describe('mealServingTotals', () => {
  const meal: Meal = {
    id: 'pot',
    name: 'Pot',
    categoryId: 'lunch',
    servings: 3,
    ingredients: [
      ingredient({ id: 'oats', selectedProductId: 'oats', quantity: 150 }),
      ingredient({ id: 'milk', productIds: ['milk-a', 'milk-b'], selectedProductId: 'milk-a', quantity: 750 }),
    ],
  }

  it('divides nutrition and weight of the whole recipe by the serving count', () => {
    const totals = mealServingTotals(meal, products)
    expect(totals.servings).toBe(3)
    expectNutrition(totals.whole.nutrition, { kcal: 663, protein: 23.25, carbs: 91.5, fat: 19.5 })
    expect(totals.whole.weight).toBe(900)
    expectNutrition(totals.perServing.nutrition, { kcal: 221, protein: 7.75, carbs: 30.5, fat: 6.5 })
    expect(totals.perServing.weight).toBe(300)
  })

  it('treats meals without a serving count as one serving', () => {
    const { servings: _, ...single } = meal
    const totals = mealServingTotals(single, products)
    expect(totals.servings).toBe(1)
    expect(totals.perServing).toEqual(totals.whole)
  })

  it('reflects a changed serving count without changing quantities', () => {
    const totals = mealServingTotals({ ...meal, servings: 4.5 }, products)
    expect(totals.perServing.nutrition.kcal).toBeCloseTo(663 / 4.5, 10)
    expect(totals.whole.weight).toBe(900)
  })
})
