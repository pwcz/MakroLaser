import { describe, expect, it } from 'vitest'
import { cleanMealName, createIngredient, getServings, isValidServings } from './meals'
import type { Product } from './types'

const banana: Product = { id: 'banana', name: 'Banan', unit: 'g', per100: { kcal: 97, protein: 1, carbs: 21, fat: 0.3 } }

describe('createIngredient', () => {
  it('creates a single-product ingredient with the product selected', () => {
    expect(createIngredient(banana, 120, [])).toEqual({
      id: 'banana',
      name: 'Banan',
      productIds: ['banana'],
      defaultProductId: 'banana',
      selectedProductId: 'banana',
      quantity: 120,
    })
  })

  it('generates an id that is unique within the meal', () => {
    expect(createIngredient(banana, 1, ['banana']).id).toBe('banana-2')
    expect(createIngredient(banana, 1, ['banana', 'banana-2']).id).toBe('banana-3')
  })
})

describe('cleanMealName', () => {
  it('trims the name', () => {
    expect(cleanMealName('  Indyk z ryżem ')).toBe('Indyk z ryżem')
  })

  it('rejects empty names', () => {
    expect(cleanMealName('')).toBeNull()
    expect(cleanMealName('   ')).toBeNull()
  })
})

describe('servings', () => {
  it('accepts positive serving counts, including decimals', () => {
    for (const value of [1, 3, 2.5, 0.5]) expect(isValidServings(value)).toBe(true)
  })

  it('rejects zero, negative and non-finite serving counts', () => {
    for (const value of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) expect(isValidServings(value)).toBe(false)
  })

  it('defaults to one serving when the meal has no valid serving count', () => {
    expect(getServings({})).toBe(1)
    expect(getServings({ servings: 3 })).toBe(3)
    expect(getServings({ servings: 0 })).toBe(1)
  })
})
