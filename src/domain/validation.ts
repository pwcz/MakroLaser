import { findMealReferenceProblems } from './integrity'
import { isValidServings } from './meals'
import type {
  AppState,
  CategoryId,
  Meal,
  MealIngredient,
  NutritionValues,
  Product,
  Unit,
} from './types'

/**
 * Validates untrusted data (localStorage content, imported JSON) and rebuilds it as a
 * clean AppState containing only known fields. Error messages are user-facing (Polish).
 */

export type ValidationResult = { ok: true; state: AppState } | { ok: false; errors: string[] }

export const CATEGORY_IDS: readonly CategoryId[] = ['breakfast', 'lunch', 'dinner', 'snacks']
const UNITS: readonly Unit[] = ['g', 'ml']
const MAX_ERRORS = 20

type Data = Record<string, unknown>

const isRecord = (value: unknown): value is Data =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
const isNonNegativeNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0
const isNonEmptyString = (value: unknown): value is string => typeof value === 'string' && value.trim() !== ''
const isUnit = (value: unknown): value is Unit => UNITS.includes(value as Unit)
const isCategoryId = (value: unknown): value is CategoryId => CATEGORY_IDS.includes(value as CategoryId)

function readNutrition(value: unknown, where: string, errors: string[]): NutritionValues | null {
  if (!isRecord(value)) {
    errors.push(`${where}: brak wartości odżywczych.`)
    return null
  }
  const { kcal, protein, carbs, fat } = value
  if (![kcal, protein, carbs, fat].every(isNonNegativeNumber)) {
    errors.push(`${where}: wartości odżywcze muszą być liczbami nieujemnymi.`)
    return null
  }
  return { kcal: kcal as number, protein: protein as number, carbs: carbs as number, fat: fat as number }
}

function readProduct(value: unknown, index: number, errors: string[]): Product | null {
  const where = `Produkt nr ${index + 1}`
  if (!isRecord(value)) {
    errors.push(`${where}: nieprawidłowy format.`)
    return null
  }
  const problems: string[] = []
  if (!isNonEmptyString(value.id)) problems.push(`${where}: brak identyfikatora.`)
  if (!isNonEmptyString(value.name)) problems.push(`${where}: brak nazwy.`)
  if (!isUnit(value.unit)) problems.push(`${where}: jednostka musi być „g” lub „ml”.`)
  if (value.isCustom !== undefined && typeof value.isCustom !== 'boolean') {
    problems.push(`${where}: nieprawidłowe pole isCustom.`)
  }
  errors.push(...problems)
  const per100 = readNutrition(value.per100, where, errors)
  if (problems.length > 0 || !per100) return null

  const product: Product = {
    id: value.id as string,
    name: (value.name as string).trim(),
    unit: value.unit as Unit,
    per100,
  }
  if (value.isCustom === true) product.isCustom = true
  return product
}

function readIngredient(value: unknown, where: string, errors: string[]): MealIngredient | null {
  if (!isRecord(value)) {
    errors.push(`${where}: nieprawidłowy format składnika.`)
    return null
  }
  const { id, name, productIds, defaultProductId, selectedProductId, quantity, step } = value
  if (
    !isNonEmptyString(id) ||
    !isNonEmptyString(name) ||
    !Array.isArray(productIds) ||
    !productIds.every(isNonEmptyString) ||
    !isNonEmptyString(defaultProductId) ||
    !isNonEmptyString(selectedProductId) ||
    !isNonNegativeNumber(quantity) ||
    (step !== undefined && !(isNonNegativeNumber(step) && step > 0))
  ) {
    errors.push(`${where}: nieprawidłowe dane składnika.`)
    return null
  }

  const ingredient: MealIngredient = {
    id,
    name: name.trim(),
    productIds: [...productIds],
    defaultProductId,
    selectedProductId,
    quantity,
  }
  if (step !== undefined) ingredient.step = step
  return ingredient
}

function readMeal(value: unknown, index: number, errors: string[]): Meal | null {
  const where = `Posiłek nr ${index + 1}`
  if (!isRecord(value) || !isNonEmptyString(value.id) || !isNonEmptyString(value.name)) {
    errors.push(`${where}: brak identyfikatora lub nazwy.`)
    return null
  }
  if (!isCategoryId(value.categoryId)) {
    errors.push(`${where}: nieznana kategoria.`)
    return null
  }
  if (!Array.isArray(value.ingredients)) {
    errors.push(`${where}: brak listy składników.`)
    return null
  }
  const { servings } = value
  if (servings !== undefined && !(typeof servings === 'number' && isValidServings(servings))) {
    errors.push(`${where}: liczba porcji musi być liczbą większą od zera.`)
    return null
  }

  const ingredients: MealIngredient[] = []
  value.ingredients.forEach((item, i) => {
    const ingredient = readIngredient(item, `${where} („${value.name as string}”), składnik nr ${i + 1}`, errors)
    if (ingredient) ingredients.push(ingredient)
  })

  const meal: Meal = { id: value.id, name: value.name.trim(), categoryId: value.categoryId, ingredients }
  if (servings !== undefined) meal.servings = servings as number
  return meal
}

export function validateAppState(input: unknown): ValidationResult {
  if (!isRecord(input)) return { ok: false, errors: ['Plik nie zawiera konfiguracji MakroLaser.'] }

  const errors: string[] = []
  if (input.schemaVersion !== 1) errors.push('Nieobsługiwana wersja konfiguracji.')
  if (!Array.isArray(input.products)) errors.push('Brak listy produktów.')
  if (!Array.isArray(input.meals)) errors.push('Brak listy posiłków.')
  if (errors.length > 0) return { ok: false, errors }

  const products = (input.products as unknown[])
    .map((item, i) => readProduct(item, i, errors))
    .filter((p): p is Product => p !== null)
  const meals = (input.meals as unknown[])
    .map((item, i) => readMeal(item, i, errors))
    .filter((m): m is Meal => m !== null)

  if (errors.length === 0) errors.push(...findMealReferenceProblems(meals, products))
  if (errors.length > 0) return { ok: false, errors: errors.slice(0, MAX_ERRORS) }

  // UI state is not essential: invalid entries are dropped instead of rejecting the file.
  const ui = isRecord(input.ui) ? input.ui : {}
  const expanded = Array.isArray(ui.expandedCategoryIds) ? ui.expandedCategoryIds.filter(isCategoryId) : []

  return {
    ok: true,
    state: { schemaVersion: 1, products, meals, ui: { expandedCategoryIds: [...new Set(expanded)] } },
  }
}
