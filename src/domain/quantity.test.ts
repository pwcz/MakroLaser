import { describe, expect, it } from 'vitest'
import { parseQuantity, stepQuantity } from './quantity'

describe('parseQuantity', () => {
  it('parses integers and decimals with dot or comma', () => {
    expect(parseQuantity('50')).toBe(50)
    expect(parseQuantity(' 12.5 ')).toBe(12.5)
    expect(parseQuantity('12,5')).toBe(12.5)
    expect(parseQuantity('0')).toBe(0)
    expect(parseQuantity(',5')).toBe(0.5)
    expect(parseQuantity('5.')).toBe(5)
  })

  it('rejects empty, negative and non-numeric input', () => {
    for (const input of ['', '  ', '-5', 'abc', '1e3', '1.2.3', '.', '12g', 'Infinity']) {
      expect(parseQuantity(input)).toBeNull()
    }
  })
})

describe('stepQuantity', () => {
  it('adds and subtracts the step', () => {
    expect(stepQuantity(50, 5, 1)).toBe(55)
    expect(stepQuantity(50, 5, -1)).toBe(45)
  })

  it('never goes below zero', () => {
    expect(stepQuantity(3, 5, -1)).toBe(0)
    expect(stepQuantity(0, 1, -1)).toBe(0)
  })

  it('avoids floating point drift', () => {
    expect(stepQuantity(0.2, 0.1, 1)).toBe(0.3)
  })
})
