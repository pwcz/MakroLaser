import { computed, ref, watch } from 'vue'
import { categories, createInitialState, getSeedMeal } from '../data/seed'
import {
  addAlternative as withAlternative,
  cleanMealName,
  createIngredient,
  isValidServings,
  removeAlternative as withoutAlternative,
} from '../domain/meals'
import { indexProducts, sanitizeQuantity } from '../domain/nutrition'
import { createProductId, findProductUsage, type ProductUsage } from '../domain/products'
import type { AppState, CategoryId, Meal, MealIngredient, Product } from '../domain/types'
import { loadState, saveState } from './storage'

/**
 * Shared application state (module-level singleton) and the actions that modify it.
 * Calculations live in src/domain; this module only wires them to Vue reactivity.
 * Every change is saved to localStorage automatically.
 */

export type ProductInput = Pick<Product, 'name' | 'unit' | 'per100'>

const state = ref<AppState>(loadState() ?? createInitialState())
/** True when the last attempt to save to localStorage failed. */
const saveFailed = ref(false)

watch(
  state,
  (value) => {
    saveFailed.value = !saveState(value)
  },
  { deep: true },
)

const productIndex = computed(() => indexProducts(state.value.products))
const sortedProducts = computed(() =>
  [...state.value.products].sort((a, b) => a.name.localeCompare(b.name, 'pl')),
)

function findMeal(mealId: string): Meal | undefined {
  return state.value.meals.find((m) => m.id === mealId)
}

function findIngredient(mealId: string, ingredientId: string): MealIngredient | undefined {
  return findMeal(mealId)?.ingredients.find((i) => i.id === ingredientId)
}

// --- Meals -------------------------------------------------------------------

function setQuantity(mealId: string, ingredientId: string, quantity: number): void {
  const ingredient = findIngredient(mealId, ingredientId)
  if (ingredient) ingredient.quantity = sanitizeQuantity(quantity)
}

/** Only changes the selection; the quantity and the product database stay untouched. */
function selectProduct(mealId: string, ingredientId: string, productId: string): void {
  const ingredient = findIngredient(mealId, ingredientId)
  if (ingredient?.productIds.includes(productId)) ingredient.selectedProductId = productId
}

function addIngredient(mealId: string, productId: string, quantity: number): void {
  const meal = findMeal(mealId)
  const product = productIndex.value.get(productId)
  if (!meal || !product) return
  const existingIds = meal.ingredients.map((i) => i.id)
  meal.ingredients.push(createIngredient(product, sanitizeQuantity(quantity), existingIds))
}

/** Adds a same-unit product to the ingredient's alternatives and selects it. */
function addAlternative(mealId: string, ingredientId: string, productId: string): boolean {
  const ingredient = findIngredient(mealId, ingredientId)
  const next = ingredient && withAlternative(ingredient, productId, productIndex.value)
  if (!ingredient || !next) return false
  Object.assign(ingredient, next)
  return true
}

/** Removes a product from the ingredient's alternatives; the last product is never removed. */
function removeAlternative(mealId: string, ingredientId: string, productId: string): boolean {
  const ingredient = findIngredient(mealId, ingredientId)
  const next = ingredient && withoutAlternative(ingredient, productId)
  if (!ingredient || !next) return false
  Object.assign(ingredient, next)
  return true
}

function removeIngredient(mealId: string, ingredientId: string): void {
  const meal = findMeal(mealId)
  if (meal) meal.ingredients = meal.ingredients.filter((i) => i.id !== ingredientId)
}

/** Changes how many servings the recipe makes; quantities stay unchanged. */
function setServings(mealId: string, servings: number): void {
  const meal = findMeal(mealId)
  if (meal && isValidServings(servings)) meal.servings = servings
}

/** Adds a ready-made meal (e.g. created from a recipe) and expands its category in the sidebar. */
function addMeal(meal: Meal): void {
  state.value.meals.push(meal)
  if (!state.value.ui.expandedCategoryIds.includes(meal.categoryId)) {
    state.value.ui.expandedCategoryIds = [...state.value.ui.expandedCategoryIds, meal.categoryId]
  }
}

/**
 * Meals that are not in the seed data (created in the app or imported).
 * Only these can be renamed or deleted; seed meals can be reset instead.
 */
function isUserMeal(mealId: string): boolean {
  return findMeal(mealId) !== undefined && getSeedMeal(mealId) === undefined
}

/** Changes only the displayed name; the id (and the meal's address) stays the same. */
function renameMeal(mealId: string, name: string): boolean {
  const cleanName = cleanMealName(name)
  const meal = findMeal(mealId)
  if (!meal || !cleanName || !isUserMeal(mealId)) return false
  meal.name = cleanName
  return true
}

function deleteMeal(mealId: string): boolean {
  if (!isUserMeal(mealId)) return false
  state.value.meals = state.value.meals.filter((m) => m.id !== mealId)
  return true
}

function canResetMeal(mealId: string): boolean {
  return getSeedMeal(mealId) !== undefined
}

/** Restores the meal exactly as defined in the seed: ingredients, quantities and default products. */
/** A detached copy of the meal, e.g. to undo the changes made in edit mode. */
function snapshotMeal(mealId: string): Meal | undefined {
  const meal = findMeal(mealId)
  return meal && (JSON.parse(JSON.stringify(meal)) as Meal)
}

/** Puts back a meal saved with snapshotMeal (same id); does nothing if the meal no longer exists. */
function restoreMeal(snapshot: Meal): void {
  const index = state.value.meals.findIndex((m) => m.id === snapshot.id)
  if (index !== -1) state.value.meals[index] = snapshot
}

function resetMeal(mealId: string): void {
  const seedMeal = getSeedMeal(mealId)
  const index = state.value.meals.findIndex((m) => m.id === mealId)
  if (seedMeal && index !== -1) state.value.meals[index] = seedMeal
}

// --- Products ----------------------------------------------------------------

function productUsage(productId: string): ProductUsage[] {
  return findProductUsage(productId, state.value.meals)
}

function addProduct(input: ProductInput): string {
  const id = createProductId(input.name, state.value.products.map((p) => p.id))
  state.value.products.push({ id, name: input.name.trim(), unit: input.unit, per100: { ...input.per100 }, isCustom: true })
  return id
}

/**
 * Updates name and nutrition values. The unit can only change while the product is unused,
 * because all alternatives of an ingredient must share one unit.
 */
function updateProduct(productId: string, input: ProductInput): boolean {
  const product = productIndex.value.get(productId)
  if (!product) return false
  if (input.unit !== product.unit && productUsage(productId).length > 0) return false
  product.name = input.name.trim()
  product.unit = input.unit
  product.per100 = { ...input.per100 }
  return true
}

/** Only unused custom products can be deleted, so no ingredient is left without its product. */
function canDeleteProduct(productId: string): boolean {
  return productIndex.value.get(productId)?.isCustom === true && productUsage(productId).length === 0
}

function deleteProduct(productId: string): boolean {
  if (!canDeleteProduct(productId)) return false
  state.value.products = state.value.products.filter((p) => p.id !== productId)
  return true
}

// --- Whole configuration -----------------------------------------------------

/** Replaces everything with an already validated state (JSON import). */
function replaceState(next: AppState): void {
  state.value = next
}

function resetAll(): void {
  state.value = createInitialState()
}

// --- UI ----------------------------------------------------------------------

function toggleCategory(categoryId: CategoryId): void {
  const expanded = state.value.ui.expandedCategoryIds
  state.value.ui.expandedCategoryIds = expanded.includes(categoryId)
    ? expanded.filter((id) => id !== categoryId)
    : [...expanded, categoryId]
}

export function useBoard() {
  return {
    state,
    saveFailed,
    categories,
    productIndex,
    sortedProducts,
    findMeal,
    setQuantity,
    selectProduct,
    addIngredient,
    removeIngredient,
    addAlternative,
    removeAlternative,
    addMeal,
    setServings,
    isUserMeal,
    renameMeal,
    deleteMeal,
    canResetMeal,
    resetMeal,
    snapshotMeal,
    restoreMeal,
    productUsage,
    addProduct,
    updateProduct,
    canDeleteProduct,
    deleteProduct,
    replaceState,
    resetAll,
    toggleCategory,
  }
}
