<script setup lang="ts">
import { computed, ref } from 'vue'
import { searchMeals } from '../domain/search'
import { useBoard } from '../state/useBoard'
import { useRoute, type PageName } from '../state/useRoute'
import AppIcon from './AppIcon.vue'
import CategoryGroup from './CategoryGroup.vue'

const emit = defineEmits<{ navigate: [] }>()

const { state, categories, toggleCategory } = useBoard()
const { route, goToMeal, goTo } = useRoute()

const query = ref('')
const isSearching = computed(() => query.value.trim() !== '')
const visibleMeals = computed(() => searchMeals(state.value.meals, query.value))

const activeMealId = computed(() => (route.value.name === 'meal' ? route.value.mealId : null))

const groups = computed(() =>
  categories
    .map((category) => {
      const meals = visibleMeals.value.filter((m) => m.categoryId === category.id)
      // While searching, categories with results are expanded automatically
      // without changing the saved expand/collapse state.
      const expanded = isSearching.value
        ? meals.length > 0
        : state.value.ui.expandedCategoryIds.includes(category.id)
      return { category, meals, expanded }
    })
    .filter((group) => !isSearching.value || group.meals.length > 0),
)

function openMeal(mealId: string): void {
  goToMeal(mealId)
  emit('navigate')
}

function openPage(name: PageName): void {
  goTo(name)
  emit('navigate')
}

const footerLinks = [
  { name: 'new-meal', label: 'Nowy posiłek', icon: 'plus' },
  { name: 'products', label: 'Produkty', icon: 'box' },
  { name: 'settings', label: 'Ustawienia', icon: 'settings' },
] as const

function openFirstResult(): void {
  const first = groups.value[0]?.meals[0]
  if (isSearching.value && first) openMeal(first.id)
}
</script>

<template>
  <nav class="flex h-full flex-col bg-slate-900 text-slate-300" aria-label="Posiłki">
    <div class="px-4 pb-3 pt-5">
      <button type="button" class="text-sm font-semibold tracking-[0.2em] text-white" @click="openPage('home')">
        MAKROLASER
      </button>
    </div>

    <div class="px-3 pb-3">
      <label class="relative block">
        <span class="sr-only">Szukaj posiłku</span>
        <AppIcon name="search" class="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
        <input
          v-model="query"
          type="search"
          placeholder="Szukaj posiłku…"
          class="w-full rounded-md border border-slate-700 bg-slate-800 py-1.5 pl-8 pr-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
          @keydown.enter.prevent="openFirstResult"
          @keydown.esc="query = ''"
        />
      </label>
    </div>

    <div class="flex-1 space-y-1 overflow-y-auto px-2 pb-4">
      <CategoryGroup
        v-for="group in groups"
        :key="group.category.id"
        :category="group.category"
        :meals="group.meals"
        :expanded="group.expanded"
        :collapsible="!isSearching"
        :query="query"
        :active-meal-id="activeMealId"
        @toggle="toggleCategory(group.category.id)"
        @select="openMeal"
      />
      <p v-if="isSearching && groups.length === 0" class="px-2 py-2 text-sm text-slate-500">
        Brak wyników dla „{{ query.trim() }}”
      </p>
    </div>

    <div class="space-y-0.5 border-t border-slate-800 px-2 py-2">
      <button
        v-for="link in footerLinks"
        :key="link.name"
        type="button"
        class="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm"
        :class="route.name === link.name ? 'bg-white/10 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'"
        :aria-current="route.name === link.name ? 'page' : undefined"
        @click="openPage(link.name)"
      >
        <AppIcon :name="link.icon" class="size-4" />
        {{ link.label }}
      </button>
    </div>
  </nav>
</template>
