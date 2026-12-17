<script setup lang="ts">
import type { MealTotals } from '../domain/nutrition'
import { formatKcal, formatMacro } from '../utils/format'

defineProps<{ totals: MealTotals }>()
</script>

<template>
  <section aria-label="Podsumowanie posiłku" class="flex flex-wrap items-end gap-x-8 gap-y-3">
    <div>
      <div class="text-3xl font-semibold tabular-nums text-slate-900">
        {{ formatKcal(totals.nutrition.kcal) }}<span class="ml-1 text-base font-normal text-slate-500">kcal</span>
      </div>
    </div>
    <dl class="flex gap-6 text-sm">
      <div>
        <dt class="text-xs text-slate-500">Białko</dt>
        <dd class="font-semibold tabular-nums text-slate-800">{{ formatMacro(totals.nutrition.protein) }} g</dd>
      </div>
      <div>
        <dt class="text-xs text-slate-500">Węglowodany</dt>
        <dd class="font-semibold tabular-nums text-slate-800">{{ formatMacro(totals.nutrition.carbs) }} g</dd>
      </div>
      <div>
        <dt class="text-xs text-slate-500">Tłuszcz</dt>
        <dd class="font-semibold tabular-nums text-slate-800">{{ formatMacro(totals.nutrition.fat) }} g</dd>
      </div>
      <div title="Szacunkowa waga składników przed obróbką (1 ml liczony jako 1 g)">
        <dt class="text-xs text-slate-500">Waga*</dt>
        <dd class="font-semibold tabular-nums text-slate-800">{{ formatKcal(totals.weight) }} g</dd>
      </div>
    </dl>
  </section>
</template>
