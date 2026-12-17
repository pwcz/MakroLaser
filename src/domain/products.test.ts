import { describe, expect, it } from 'vitest'
import { createFixtureState } from '../test/fixtures'
import { createProductId, findProductUsage } from './products'

describe('createProductId', () => {
  it('derives an ASCII slug from the name', () => {
    expect(createProductId('Mleko kokosowe 3,2%', [])).toBe('mleko-kokosowe-3-2')
    expect(createProductId('Łosoś wędzony', [])).toBe('losos-wedzony')
  })

  it('falls back to a generic id for names without letters or digits', () => {
    expect(createProductId('***', [])).toBe('produkt')
  })

  it('makes the id unique', () => {
    expect(createProductId('Migdały', ['migdaly'])).toBe('migdaly-2')
    expect(createProductId('Migdały', ['migdaly', 'migdaly-2'])).toBe('migdaly-3')
  })
})

describe('findProductUsage', () => {
  const { meals } = createFixtureState()

  it('finds products used as the selected product', () => {
    expect(findProductUsage('oat-flakes', meals)).toEqual([
      { mealId: 'test-meal', mealName: 'Owsianka testowa', ingredientName: 'Płatki owsiane' },
    ])
  })

  it('finds products used only as an alternative', () => {
    expect(findProductUsage('milk-b', meals)).toHaveLength(1)
  })

  it('returns nothing for unused products', () => {
    expect(findProductUsage('unknown', meals)).toEqual([])
  })
})
