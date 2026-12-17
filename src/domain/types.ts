/**
 * Core data model. Framework-independent: no Vue imports allowed in src/domain.
 */

export type Unit = 'g' | 'ml'

/** Nutritional values: per 100 g/ml for products, absolute for calculated results. */
export interface NutritionValues {
  kcal: number
  protein: number
  carbs: number
  fat: number
}

export interface Product {
  id: string
  name: string
  unit: Unit
  /** Nutritional values per 100 g or 100 ml (depending on `unit`). */
  per100: NutritionValues
  /** Products created by the user. Only custom products can be deleted. */
  isCustom?: boolean
}

export type CategoryId = 'breakfast' | 'lunch' | 'dinner' | 'snacks'

export interface MealCategory {
  id: CategoryId
  /** User-facing (Polish) label. */
  name: string
  order: number
}

/**
 * A slot in a meal (e.g. "Almond milk") that can be filled by one of several
 * compatible products. All products in `productIds` must share the same unit,
 * because the quantity is kept when switching products.
 *
 * `productIds` is a plain list so that alternatives can later be added or
 * removed through the UI without changing the model.
 */
export interface MealIngredient {
  /** Unique within its meal. */
  id: string
  /** Generic role of the ingredient, shown to the user. */
  name: string
  /** Compatible products; one entry means no product selector is shown. */
  productIds: string[]
  defaultProductId: string
  selectedProductId: string
  /** Quantity in the unit shared by all `productIds`. */
  quantity: number
  /** Step for the +/- buttons. Defaults to DEFAULT_QUANTITY_STEP. */
  step?: number
}

export interface Meal {
  id: string
  name: string
  categoryId: CategoryId
  /** Ingredient quantities for the whole recipe (all servings together). */
  ingredients: MealIngredient[]
  /**
   * How many servings the recipe makes; nutrition is shown per serving.
   * Missing means 1 (quantities are already for a single serving).
   */
  servings?: number
}

export interface UiState {
  expandedCategoryIds: CategoryId[]
}

/** Complete user configuration: persisted to localStorage and used for export/import. */
export interface AppState {
  schemaVersion: 1
  products: Product[]
  meals: Meal[]
  ui: UiState
}

export const DEFAULT_QUANTITY_STEP = 5
