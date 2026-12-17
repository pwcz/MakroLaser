import { createSlugId } from './ids'
import type { Meal } from './types'

/** Readable, unique product id derived from the name, e.g. "Mleko kokosowe" -> "mleko-kokosowe". */
export function createProductId(name: string, existingIds: readonly string[]): string {
  return createSlugId(name, existingIds, 'produkt')
}

export interface ProductUsage {
  mealId: string
  mealName: string
  ingredientName: string
}

/** Every ingredient that lists the product (as selected product or as an alternative). */
export function findProductUsage(productId: string, meals: readonly Meal[]): ProductUsage[] {
  return meals.flatMap((meal) =>
    meal.ingredients
      .filter((ingredient) => ingredient.productIds.includes(productId))
      .map((ingredient) => ({ mealId: meal.id, mealName: meal.name, ingredientName: ingredient.name })),
  )
}
