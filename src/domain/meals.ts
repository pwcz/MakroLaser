import type { ProductIndex } from './nutrition'
import type { Meal, MealIngredient, Product } from './types'

/**
 * Creates a new single-product ingredient with an id that is unique within the meal.
 * Alternatives can be added afterwards with addAlternative.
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

/** The unit shared by the ingredient's products: from the selected one, else any known one. */
function ingredientUnit(ingredient: MealIngredient, products: ProductIndex): Product['unit'] | null {
  const selected = products.get(ingredient.selectedProductId)
  if (selected) return selected.unit
  for (const id of ingredient.productIds) {
    const product = products.get(id)
    if (product) return product.unit
  }
  return null
}

/**
 * Products that can be added as alternatives: same unit as the ingredient and not in it yet.
 * Keeps the order of `products`.
 */
export function alternativeChoices(
  ingredient: MealIngredient,
  products: readonly Product[],
  index: ProductIndex,
): Product[] {
  const unit = ingredientUnit(ingredient, index)
  if (unit === null) return []
  return products.filter((p) => p.unit === unit && !ingredient.productIds.includes(p.id))
}

/**
 * Adds a product as an alternative and selects it; the default product, quantity and
 * name stay unchanged. Returns null for an unknown product, a duplicate or another unit.
 */
export function addAlternative(ingredient: MealIngredient, productId: string, index: ProductIndex): MealIngredient | null {
  const product = index.get(productId)
  if (!product || ingredient.productIds.includes(productId)) return null
  if (product.unit !== ingredientUnit(ingredient, index)) return null
  return { ...ingredient, productIds: [...ingredient.productIds, productId], selectedProductId: productId }
}

/**
 * Removes a product from the ingredient's alternatives. The last product cannot be removed.
 * - Removing the default: the selected product becomes the default if it remains,
 *   otherwise the first remaining product.
 * - Removing the selected product: the (possibly new) default is selected.
 * Returns null if the product is not in the list or is the only one.
 */
export function removeAlternative(ingredient: MealIngredient, productId: string): MealIngredient | null {
  if (!ingredient.productIds.includes(productId)) return null

  const productIds = ingredient.productIds.filter((id) => id !== productId)
  const [firstRemaining] = productIds
  if (firstRemaining === undefined) return null

  const selectedRemains = productIds.includes(ingredient.selectedProductId)
  const defaultProductId =
    ingredient.defaultProductId !== productId
      ? ingredient.defaultProductId
      : selectedRemains
        ? ingredient.selectedProductId
        : firstRemaining
  const selectedProductId = selectedRemains ? ingredient.selectedProductId : defaultProductId

  return { ...ingredient, productIds, defaultProductId, selectedProductId }
}
