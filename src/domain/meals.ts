import type { Meal, MealIngredient, Product } from './types'

/**
 * Creates a new single-product ingredient with an id that is unique within the meal.
 * Its product list can later be extended with alternatives.
 */
export function createIngredient(product: Product, quantity: number, existingIds: readonly string[]): MealIngredient {
  let id = product.id
  for (let suffix = 2; existingIds.includes(id); suffix++) id = `${product.id}-${suffix}`

  return {
    id,
    name: product.name,
    productIds: [product.id],
    defaultProductId: product.id,
    selectedProductId: product.id,
    quantity,
  }
}

/** Trimmed meal name, or null if it is empty. */
export function cleanMealName(name: string): string | null {
  const trimmed = name.trim()
  return trimmed === '' ? null : trimmed
}

/** A serving count must be a finite number greater than zero (decimals allowed). */
export function isValidServings(servings: number): boolean {
  return Number.isFinite(servings) && servings > 0
}

/** Number of servings the meal's recipe makes; 1 when not set (or invalid). */
export function getServings(meal: Pick<Meal, 'servings'>): number {
  return meal.servings !== undefined && isValidServings(meal.servings) ? meal.servings : 1
}
