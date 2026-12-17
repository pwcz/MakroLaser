/**
 * Display formatting (Polish locale). Rounding happens only here, never in calculations.
 */

const kcalFormat = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 0 })
const macroFormat = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 1 })
const quantityFormat = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 2, useGrouping: false })

// Avoids "-0" when a tiny negative rounding error is displayed.
const clean = (value: number): number => (Object.is(value, -0) || Math.abs(value) < 1e-9 ? 0 : value)

export const formatKcal = (value: number): string => kcalFormat.format(clean(value))
export const formatMacro = (value: number): string => macroFormat.format(clean(value))
/** Also used as the editable value of quantity inputs, so it must round-trip through parseQuantity. */
export const formatQuantity = (value: number): string => quantityFormat.format(clean(value))

const pluralRules = new Intl.PluralRules('pl-PL')

/** Polish plural form, e.g. pluralize(1, 'posiłek', 'posiłki', 'posiłków') -> "1 posiłek". */
export function pluralize(count: number, one: string, few: string, many: string): string {
  const category = pluralRules.select(count)
  const word = category === 'one' ? one : category === 'few' ? few : many
  return `${count} ${word}`
}
