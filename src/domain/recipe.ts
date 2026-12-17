import { createSlugId } from './ids'
import { createIngredient, isValidServings } from './meals'
import type { ProductIndex } from './nutrition'
import type { CategoryId, Meal, MealIngredient } from './types'

/**
 * Creating a meal from a recipe: the user enters quantities for the whole recipe and
 * the number of servings it makes. Quantities are stored unchanged together with the
 * serving count; nutrition is divided per serving when displayed.
 */

export interface RecipeIngredientInput {
  productId: string
  /** Quantity for the whole recipe. */
  totalQuantity: number
}

export interface RecipeInput {
  name: string
  categoryId: CategoryId
  /** How many servings the whole recipe makes. 1 = quantities are for a single serving. */
  servings: number
  ingredients: RecipeIngredientInput[]
}

export type RecipeResult = { ok: true; meal: Meal } | { ok: false; errors: string[] }

/** Returns user-facing (Polish) problems; an empty array means the recipe can be created. */
export function validateRecipe(input: RecipeInput, products: ProductIndex): string[] {
  const errors: string[] = []

  if (input.name.trim() === '') errors.push('Podaj nazwę posiłku.')
  if (!isValidServings(input.servings)) errors.push('Liczba porcji musi być liczbą większą od zera.')
  if (input.ingredients.length === 0) errors.push('Dodaj co najmniej jeden składnik.')

  input.ingredients.forEach((ingredient, index) => {
    const where = `Składnik nr ${index + 1}`
    if (!products.has(ingredient.productId)) errors.push(`${where}: wybierz produkt.`)
    if (!Number.isFinite(ingredient.totalQuantity) || ingredient.totalQuantity < 0) {
      errors.push(`${where}: podaj prawidłową ilość.`)
    }
  })

  return errors
}

export function createMealFromRecipe(
  input: RecipeInput,
  products: ProductIndex,
  existingMealIds: readonly string[],
): RecipeResult {
  const errors = validateRecipe(input, products)
  if (errors.length > 0) return { ok: false, errors }

  const ingredients: MealIngredient[] = []
  for (const { productId, totalQuantity } of input.ingredients) {
    const product = products.get(productId)!
    ingredients.push(createIngredient(product, totalQuantity, ingredients.map((i) => i.id)))
  }

  const meal: Meal = {
    id: createSlugId(input.name, existingMealIds, 'posilek'),
    name: input.name.trim(),
    categoryId: input.categoryId,
    ingredients,
  }
  // Single-serving meals look exactly like meals without a serving count.
  if (input.servings !== 1) meal.servings = input.servings
  return { ok: true, meal }
}
