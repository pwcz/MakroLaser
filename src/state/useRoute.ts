import { readonly, ref } from 'vue'

/**
 * Minimal hash-based routing (#/, #/meal/<id>, #/new-meal, #/products, #/settings).
 * Hash URLs work on GitHub Pages without server-side rewrites and keep the back button working.
 */

export type Route =
  | { name: 'home' }
  | { name: 'meal'; mealId: string }
  | { name: 'new-meal' }
  | { name: 'products' }
  | { name: 'settings' }

export type PageName = 'home' | 'new-meal' | 'products' | 'settings'

function parseHash(hash: string): Route {
  if (hash === '#/new-meal') return { name: 'new-meal' }
  if (hash === '#/products') return { name: 'products' }
  if (hash === '#/settings') return { name: 'settings' }

  const match = /^#\/meal\/(.+)$/.exec(hash)
  if (!match?.[1]) return { name: 'home' }
  try {
    return { name: 'meal', mealId: decodeURIComponent(match[1]) }
  } catch {
    return { name: 'home' }
  }
}

const route = ref<Route>(parseHash(window.location.hash))
window.addEventListener('hashchange', () => {
  route.value = parseHash(window.location.hash)
})

function goToMeal(mealId: string): void {
  window.location.hash = `#/meal/${encodeURIComponent(mealId)}`
}

function goTo(name: PageName): void {
  window.location.hash = name === 'home' ? '#/' : `#/${name}`
}

export function useRoute() {
  return { route: readonly(route), goToMeal, goTo, goHome: () => goTo('home') }
}
