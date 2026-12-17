import { describe, expect, it } from 'vitest'
import { parseQuantity } from '../domain/quantity'
import { formatKcal, formatMacro, formatQuantity, pluralize } from './format'

describe('format', () => {
  it('rounds kcal to whole numbers', () => {
    expect(formatKcal(649.6)).toBe('650')
    expect(formatKcal(0.2)).toBe('0')
  })

  it('rounds macros to one decimal with a Polish comma', () => {
    expect(formatMacro(6.54)).toBe('6,5')
    expect(formatMacro(30)).toBe('30')
  })

  it('never shows negative zero', () => {
    expect(formatMacro(-0)).toBe('0')
    expect(formatKcal(-1e-12)).toBe('0')
  })

  it('formats quantities so that they parse back to the same value', () => {
    for (const value of [0, 3, 12.5, 250, 1000, 0.25]) {
      expect(parseQuantity(formatQuantity(value))).toBe(value)
    }
  })
})

describe('pluralize', () => {
  it('uses Polish plural forms', () => {
    const meals = (n: number) => pluralize(n, 'posiłek', 'posiłki', 'posiłków')
    expect(meals(1)).toBe('1 posiłek')
    expect(meals(3)).toBe('3 posiłki')
    expect(meals(5)).toBe('5 posiłków')
    expect(meals(22)).toBe('22 posiłki')
    expect(meals(12)).toBe('12 posiłków')
    expect(meals(0)).toBe('0 posiłków')
  })
})
