<script setup lang="ts">
import type { Meal, MealCategory } from '../domain/types'
import AppIcon from './AppIcon.vue'
import HighlightText from './HighlightText.vue'

defineProps<{
  category: MealCategory
  meals: readonly Meal[]
  expanded: boolean
  /** False while searching: expansion then follows the search results. */
  collapsible: boolean
  query: string
  activeMealId: string | null
}>()

const emit = defineEmits<{ toggle: []; select: [mealId: string] }>()
</script>

<template>
  <div>
    <button
      type="button"
      class="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm font-medium text-slate-200 hover:bg-white/5 disabled:cursor-default disabled:hover:bg-transparent"
      :aria-expanded="expanded"
      :disabled="!collapsible"
      @click="emit('toggle')"
    >
      <AppIcon name="chevron" class="size-3.5 shrink-0 text-slate-500" :class="{ 'rotate-90': expanded }" />
      <span class="flex-1">{{ category.name }}</span>
      <span class="text-xs tabular-nums text-slate-500">{{ meals.length }}</span>
    </button>

    <ul v-if="expanded" class="mb-1 mt-0.5 space-y-0.5 pl-5">
      <li v-for="meal in meals" :key="meal.id">
        <button
          type="button"
          class="w-full truncate rounded-md px-2 py-1.5 text-left text-sm"
          :class="
            meal.id === activeMealId
              ? 'bg-emerald-500/15 font-medium text-emerald-300'
              : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
          "
          :aria-current="meal.id === activeMealId ? 'page' : undefined"
          @click="emit('select', meal.id)"
        >
          <HighlightText :text="meal.name" :query="query" />
        </button>
      </li>
      <li v-if="meals.length === 0" class="px-2 py-1.5 text-xs italic text-slate-500">Brak posiłków</li>
    </ul>
  </div>
</template>
