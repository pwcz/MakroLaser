import type { AppState } from '../domain/types'

/**
 * Small, hand-written dataset for unit tests. Independent of src/data, so the seed
 * JSON files can be edited freely without touching tests.
 */
export function createFixtureState(): AppState {
  return {
    schemaVersion: 1,
    products: [
      { id: 'oat-flakes', name: 'Płatki owsiane', unit: 'g', per100: { kcal: 380, protein: 13, carbs: 68, fat: 6 } },
      { id: 'milk-a', name: 'Napój migdałowy A', unit: 'ml', per100: { kcal: 13, protein: 0.5, carbs: 0, fat: 1.2 } },
      { id: 'milk-b', name: 'Napój migdałowy B', unit: 'ml', per100: { kcal: 44, protein: 0.8, carbs: 6.8, fat: 1.3 } },
    ],
    meals: [
      {
        id: 'test-meal',
        name: 'Owsianka testowa',
        categoryId: 'breakfast',
        ingredients: [
          {
            id: 'oats',
            name: 'Płatki owsiane',
            productIds: ['oat-flakes'],
            defaultProductId: 'oat-flakes',
            selectedProductId: 'oat-flakes',
            quantity: 50,
            step: 5,
          },
          {
            id: 'milk',
            name: 'Mleko',
            productIds: ['milk-a', 'milk-b'],
            defaultProductId: 'milk-a',
            selectedProductId: 'milk-a',
            quantity: 250,
            step: 10,
          },
        ],
      },
    ],
    ui: { expandedCategoryIds: ['breakfast'] },
  }
}
