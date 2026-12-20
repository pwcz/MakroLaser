import { describe, expect, it } from 'vitest'
import { findMealReferenceProblems } from './integrity'
import {
  addAlternative,
  alternativeChoices,
  cleanMealName,
  createIngredient,
  getServings,
  isValidServings,
  removeAlternative,
} from './meals'
import { indexProducts, ingredientNutrition } from './nutrition'
import type { MealIngredient, Product } from './types'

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

describe('ingredient alternatives', () => {
  const ml = (id: string, kcal: number, protein: number, carbs: number, fat: number): Product => ({
    id,
    name: id,
    unit: 'ml',
    per100: { kcal, protein, carbs, fat },
  })
  const g = (id: string, kcal: number, protein: number, carbs: number, fat: number): Product => ({
    id,
    name: id,
    unit: 'g',
    per100: { kcal, protein, carbs, fat },
  })

  const lovege = ml('almond-milk-lovege', 46, 0.7, 6.7, 1.7)
  const lidl = ml('almond-milk-lidl', 13, 0.52, 0, 1.2)
  const tymbark = ml('almond-milk-tymbark', 44, 0.8, 6.8, 1.3)
  const lemon = ml('lemon-juice', 22, 0.4, 6.9, 0.2)
  const skyrNatural = g('skyr-natural', 63, 11, 4, 0.2)
  const skyrVanilla = g('skyr-vanilla', 80, 9, 10, 0.5)
  const products = [lovege, lidl, tymbark, lemon, skyrNatural, skyrVanilla]
  const index = indexProducts(products)

  const milk: MealIngredient = {
    id: 'milk',
    name: 'Mleko migdałowe',
    productIds: [lovege.id, lidl.id, tymbark.id],
    defaultProductId: lovege.id,
    selectedProductId: lovege.id,
    quantity: 250,
    step: 10,
  }
  const skyr: MealIngredient = {
    id: 'skyr',
    name: 'Skyr',
    productIds: [skyrNatural.id],
    defaultProductId: skyrNatural.id,
    selectedProductId: skyrNatural.id,
    quantity: 150,
    step: 10,
  }

  /** The ingredient must still pass the import/load integrity rules. */
  const expectValid = (ingredient: MealIngredient): void => {
    const meal = { id: 'm', name: 'M', categoryId: 'breakfast' as const, ingredients: [ingredient] }
    expect(findMealReferenceProblems([meal], products)).toEqual([])
  }

  describe('alternativeChoices', () => {
    it('lists only products with the same unit that are not in the ingredient yet', () => {
      expect(alternativeChoices(skyr, products, index)).toEqual([skyrVanilla])
      expect(alternativeChoices(milk, products, index)).toEqual([lemon])
    })

    it('is empty when every product with the same unit is already in the ingredient', () => {
      const full = { ...milk, productIds: [...milk.productIds, lemon.id] }
      expect(alternativeChoices(full, products, index)).toEqual([])
    })

    it('uses another known product for the unit when the selected one is missing', () => {
      const broken = { ...skyr, productIds: ['missing', skyrNatural.id], selectedProductId: 'missing' }
      expect(alternativeChoices(broken, products, index)).toEqual([skyrVanilla])
    })

    it('is empty when no product of the ingredient exists', () => {
      const broken = { ...skyr, productIds: ['missing'], defaultProductId: 'missing', selectedProductId: 'missing' }
      expect(alternativeChoices(broken, products, index)).toEqual([])
    })
  })

  describe('addAlternative', () => {
    it('appends the product and selects it, keeping everything else', () => {
      expect(addAlternative(skyr, skyrVanilla.id, index)).toEqual({
        ...skyr,
        productIds: [skyrNatural.id, skyrVanilla.id],
        selectedProductId: skyrVanilla.id,
      })
    })

    it('does not change the input ingredient', () => {
      const before = structuredClone(skyr)
      addAlternative(skyr, skyrVanilla.id, index)
      expect(skyr).toEqual(before)
    })

    it('gives the values of the new product for the same quantity', () => {
      const added = addAlternative(skyr, skyrVanilla.id, index)!
      expectValid(added)
      const withVanilla = ingredientNutrition(added, index)!
      expect(withVanilla.kcal).toBeCloseTo(120, 10)
      expect(withVanilla.protein).toBeCloseTo(13.5, 10)
      expect(withVanilla.carbs).toBeCloseTo(15, 10)
      expect(withVanilla.fat).toBeCloseTo(0.75, 10)

      const withNatural = ingredientNutrition({ ...added, selectedProductId: skyrNatural.id }, index)!
      expect(withNatural.kcal).toBeCloseTo(94.5, 10)
      expect(withVanilla.kcal - withNatural.kcal).toBeCloseTo(25.5, 10)
    })

    it('rejects a product with another unit, a duplicate and an unknown product', () => {
      expect(addAlternative(skyr, lovege.id, index)).toBeNull()
      expect(addAlternative(skyr, skyrNatural.id, index)).toBeNull()
      expect(addAlternative(skyr, 'missing', index)).toBeNull()
    })
  })

  describe('removeAlternative', () => {
    it('removing the selected default makes the first remaining product default and selected', () => {
      const result = removeAlternative(milk, lovege.id)!
      expect(result).toEqual({
        ...milk,
        productIds: [lidl.id, tymbark.id],
        defaultProductId: lidl.id,
        selectedProductId: lidl.id,
      })
      expectValid(result)

      const values = ingredientNutrition(result, index)!
      expect(values.kcal).toBeCloseTo(32.5, 10)
      expect(values.protein).toBeCloseTo(1.3, 10)
      expect(values.carbs).toBe(0)
      expect(values.fat).toBeCloseTo(3, 10)
    })

    it('removing the selected product that is not the default selects the default', () => {
      const result = removeAlternative({ ...milk, selectedProductId: tymbark.id }, tymbark.id)!
      expect(result.productIds).toEqual([lovege.id, lidl.id])
      expect(result.defaultProductId).toBe(lovege.id)
      expect(result.selectedProductId).toBe(lovege.id)
      expectValid(result)
    })

    it('removing the default while another product is selected makes that product the default', () => {
      const result = removeAlternative({ ...milk, selectedProductId: tymbark.id }, lovege.id)!
      expect(result.productIds).toEqual([lidl.id, tymbark.id])
      expect(result.defaultProductId).toBe(tymbark.id)
      expect(result.selectedProductId).toBe(tymbark.id)
      expectValid(result)
    })

    it('removing a product that is neither default nor selected keeps both', () => {
      const result = removeAlternative(milk, lidl.id)!
      expect(result.productIds).toEqual([lovege.id, tymbark.id])
      expect(result.defaultProductId).toBe(lovege.id)
      expect(result.selectedProductId).toBe(lovege.id)
    })

    it('keeps quantity, step, name and id', () => {
      const result = removeAlternative(milk, lovege.id)!
      expect([result.id, result.name, result.quantity, result.step]).toEqual(['milk', 'Mleko migdałowe', 250, 10])
    })

    it('rejects removing the only product or a product that is not in the list', () => {
      expect(removeAlternative(skyr, skyrNatural.id)).toBeNull()
      expect(removeAlternative(milk, 'missing')).toBeNull()
    })

    it('does not change the input ingredient', () => {
      const before = structuredClone(milk)
      removeAlternative(milk, lovege.id)
      expect(milk).toEqual(before)
    })
  })
})
