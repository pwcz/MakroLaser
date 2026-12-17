import type { Meal, Product } from './types'

/**
 * Checks referential integrity between meals and products.
 * Returns user-facing (Polish) problem descriptions; an empty array means the data is valid.
 * Used by seed tests and by JSON import validation.
 */
export function findMealReferenceProblems(meals: readonly Meal[], products: readonly Product[]): string[] {
  const problems: string[] = []
  const productsById = new Map(products.map((p) => [p.id, p]))

  if (productsById.size !== products.length) problems.push('Powtarzające się identyfikatory produktów.')
  if (new Set(meals.map((m) => m.id)).size !== meals.length) problems.push('Powtarzające się identyfikatory posiłków.')

  for (const meal of meals) {
    if (new Set(meal.ingredients.map((i) => i.id)).size !== meal.ingredients.length) {
      problems.push(`Posiłek „${meal.id}”: powtarzające się identyfikatory składników.`)
    }

    for (const ingredient of meal.ingredients) {
      const where = `Posiłek „${meal.id}”, składnik „${ingredient.id}”`

      if (ingredient.productIds.length === 0) problems.push(`${where}: brak produktów.`)
      if (!ingredient.productIds.includes(ingredient.defaultProductId)) {
        problems.push(`${where}: produkt domyślny nie należy do listy produktów.`)
      }
      if (!ingredient.productIds.includes(ingredient.selectedProductId)) {
        problems.push(`${where}: wybrany produkt nie należy do listy produktów.`)
      }
      if (!Number.isFinite(ingredient.quantity) || ingredient.quantity < 0) {
        problems.push(`${where}: nieprawidłowa ilość.`)
      }

      const units = new Set<string>()
      for (const productId of ingredient.productIds) {
        const product = productsById.get(productId)
        if (product) units.add(product.unit)
        else problems.push(`${where}: nieznany produkt „${productId}”.`)
      }
      if (units.size > 1) problems.push(`${where}: produkty mają różne jednostki.`)
    }
  }

  return problems
}
