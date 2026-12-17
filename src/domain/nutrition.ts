import { getServings } from './meals'
import type { Meal, MealIngredient, NutritionValues, Product } from './types'

/**
 * Nutrition calculation engine. Pure functions, framework-independent.
 * Values are kept at full precision; round only for display.
 */

export type ProductIndex = ReadonlyMap<string, Product>

export const ZERO_NUTRITION: Readonly<NutritionValues> = Object.freeze({ kcal: 0, protein: 0, carbs: 0, fat: 0 })

export function indexProducts(products: readonly Product[]): ProductIndex {
  return new Map(products.map((p) => [p.id, p]))
}

/** Negative or non-numeric quantities are treated as 0. */
export function sanitizeQuantity(quantity: number): number {
  return Number.isFinite(quantity) && quantity > 0 ? quantity : 0
}

/** nutrition = value per 100 g/ml * quantity / 100 */
export function nutritionForQuantity(per100: NutritionValues, quantity: number): NutritionValues {
  const factor = sanitizeQuantity(quantity) / 100
  return {
    kcal: per100.kcal * factor,
    protein: per100.protein * factor,
    carbs: per100.carbs * factor,
    fat: per100.fat * factor,
  }
}

export function scaleNutrition(nutrition: NutritionValues, factor: number): NutritionValues {
  return {
    kcal: nutrition.kcal * factor,
    protein: nutrition.protein * factor,
    carbs: nutrition.carbs * factor,
    fat: nutrition.fat * factor,
  }
}

export function sumNutrition(items: readonly NutritionValues[]): NutritionValues {
  return items.reduce<NutritionValues>(
    (sum, n) => ({
      kcal: sum.kcal + n.kcal,
      protein: sum.protein + n.protein,
      carbs: sum.carbs + n.carbs,
      fat: sum.fat + n.fat,
    }),
    { ...ZERO_NUTRITION },
  )
}

export function getSelectedProduct(ingredient: MealIngredient, products: ProductIndex): Product | undefined {
  return products.get(ingredient.selectedProductId)
}

/** Nutrition of one ingredient using its selected product; null if that product does not exist. */
export function ingredientNutrition(ingredient: MealIngredient, products: ProductIndex): NutritionValues | null {
  const product = getSelectedProduct(ingredient, products)
  return product ? nutritionForQuantity(product.per100, ingredient.quantity) : null
}

export interface MealTotals {
  nutrition: NutritionValues
  /** Estimated raw ingredient weight in grams (1 ml counted as 1 g). */
  weight: number
  /** Ingredients whose selected product is missing; excluded from `nutrition`. */
  missingIngredientIds: string[]
}

export function mealTotals(meal: Meal, products: ProductIndex): MealTotals {
  const values: NutritionValues[] = []
  const missingIngredientIds: string[] = []
  let weight = 0

  for (const ingredient of meal.ingredients) {
    weight += sanitizeQuantity(ingredient.quantity)
    const nutrition = ingredientNutrition(ingredient, products)
    if (nutrition) values.push(nutrition)
    else missingIngredientIds.push(ingredient.id)
  }

  return { nutrition: sumNutrition(values), weight, missingIngredientIds }
}

export interface MealServingTotals {
  servings: number
  /** The whole recipe (all servings). */
  whole: MealTotals
  /** One serving: whole recipe divided by the number of servings. */
  perServing: MealTotals
}

export function mealServingTotals(meal: Meal, products: ProductIndex): MealServingTotals {
  const servings = getServings(meal)
  const whole = mealTotals(meal, products)
  return {
    servings,
    whole,
    perServing: {
      nutrition: scaleNutrition(whole.nutrition, 1 / servings),
      weight: whole.weight / servings,
      missingIngredientIds: whole.missingIngredientIds,
    },
  }
}
