import { describe, expect, it } from 'vitest'
import { highlightSegments, normalizeForSearch, searchMeals } from './search'

const meals = [{ name: 'Owsianka' }, { name: 'Jajecznica' }, { name: 'Łosoś z ryżem' }, { name: 'Kanapki' }]

describe('normalizeForSearch', () => {
  it('lowercases and strips Polish diacritics, keeping length', () => {
    const input = 'ZAŻÓŁĆ gęślą jaźń'
    expect(normalizeForSearch(input)).toBe('zazolc gesla jazn')
    expect(normalizeForSearch(input)).toHaveLength(input.length)
  })
})

describe('searchMeals', () => {
  it('returns all meals for an empty or blank query', () => {
    expect(searchMeals(meals, '')).toHaveLength(4)
    expect(searchMeals(meals, '   ')).toHaveLength(4)
  })

  it('matches substrings case-insensitively', () => {
    expect(searchMeals(meals, 'ANK').map((m) => m.name)).toEqual(['Owsianka'])
    expect(searchMeals(meals, 'KAN').map((m) => m.name)).toEqual(['Kanapki'])
  })

  it('ignores diacritics in both query and meal names', () => {
    expect(searchMeals(meals, 'losos').map((m) => m.name)).toEqual(['Łosoś z ryżem'])
    expect(searchMeals(meals, 'ryż').map((m) => m.name)).toEqual(['Łosoś z ryżem'])
  })

  it('returns nothing when there is no match', () => {
    expect(searchMeals(meals, 'pizza')).toEqual([])
  })
})

describe('highlightSegments', () => {
  it('returns the whole text unmatched for an empty query', () => {
    expect(highlightSegments('Owsianka', ' ')).toEqual([{ text: 'Owsianka', match: false }])
  })

  it('marks matching parts using the original characters', () => {
    expect(highlightSegments('Łosoś z ryżem', 'losos')).toEqual([
      { text: 'Łosoś', match: true },
      { text: ' z ryżem', match: false },
    ])
  })

  it('marks every occurrence', () => {
    expect(highlightSegments('Ananas', 'an')).toEqual([
      { text: 'An', match: true },
      { text: 'an', match: true },
      { text: 'as', match: false },
    ])
  })
})
