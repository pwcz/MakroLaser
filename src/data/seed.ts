import type { AppState, Meal, MealCategory, Product } from '../domain/types'
import categoriesJson from './categories.json'
import mealsJson from './meals.json'
import productsJson from './products.json'

// JSON imports are typed loosely (e.g. `unit: string`); seed.test.ts verifies
// that the data actually matches the model.
const seedProducts = productsJson as Product[]
const seedMeals = mealsJson as Meal[]

export const categories: readonly MealCategory[] = [...(categoriesJson as MealCategory[])].sort(
  (a, b) => a.order - b.order,
)

/** Fresh, independent copy of the initial configuration. */
export function createInitialState(): AppState {
  return {
    schemaVersion: 1,
    products: structuredClone(seedProducts),
    meals: structuredClone(seedMeals),
    ui: { expandedCategoryIds: ['breakfast'] },
  }
}

/** Fresh copy of a meal as defined in the seed (used by the per-meal reset). */
export function getSeedMeal(mealId: string): Meal | undefined {
  const meal = seedMeals.find((m) => m.id === mealId)
  return meal ? structuredClone(meal) : undefined
}
