<script setup lang="ts">
import { computed } from 'vue'
import { getSelectedProduct, ingredientNutrition, scaleNutrition, type ProductIndex } from '../domain/nutrition'
import { DEFAULT_QUANTITY_STEP, type MealIngredient } from '../domain/types'
import { formatKcal, formatMacro } from '../utils/format'
import AppIcon from './AppIcon.vue'
import QuantityInput from './QuantityInput.vue'

const props = defineProps<{
  ingredient: MealIngredient
  products: ProductIndex
  /** The quantity is for the whole recipe; nutrition is shown for one of these servings. */
  servings: number
}>()
const emit = defineEmits<{
  'update:quantity': [value: number]
  'select-product': [productId: string]
  remove: []
}>()

const product = computed(() => getSelectedProduct(props.ingredient, props.products))
const nutrition = computed(() => {
  const whole = ingredientNutrition(props.ingredient, props.products)
  return whole && scaleNutrition(whole, 1 / props.servings)
})
const hasAlternatives = computed(() => props.ingredient.productIds.length > 1)
const options = computed(() =>
  props.ingredient.productIds.map((id) => ({ id, name: props.products.get(id)?.name ?? `Brak produktu (${id})` })),
)
</script>

<template>
  <li
    class="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5 py-2.5 lg:grid-cols-[minmax(0,1fr)_9.5rem_3.5rem_3.5rem_3.5rem_3.5rem_1.75rem]"
  >
    <div class="col-start-1 row-start-1 min-w-0 lg:col-auto lg:row-auto">
      <div class="truncate text-sm font-medium text-slate-800">{{ ingredient.name }}</div>
      <select
        v-if="hasAlternatives"
        :value="ingredient.selectedProductId"
        class="mt-0.5 w-full max-w-64 rounded border border-slate-200 bg-white py-0.5 pl-1.5 pr-6 text-xs text-slate-600 focus:border-emerald-500 focus:outline-none"
        :aria-label="`Produkt: ${ingredient.name}`"
        @change="emit('select-product', ($event.target as HTMLSelectElement).value)"
      >
        <option v-for="option in options" :key="option.id" :value="option.id">{{ option.name }}</option>
      </select>
      <div v-else-if="!product" class="text-xs text-red-600">Brak produktu w bazie</div>
      <div v-else-if="product.name !== ingredient.name" class="truncate text-xs text-slate-500">
        {{ product.name }}
      </div>
    </div>

    <QuantityInput
      class="col-start-1 row-start-2 lg:col-auto lg:row-auto"
      :model-value="ingredient.quantity"
      :step="ingredient.step ?? DEFAULT_QUANTITY_STEP"
      :unit="product?.unit ?? null"
      :label="ingredient.name"
      @update:model-value="emit('update:quantity', $event)"
    />

    <!-- On narrow screens the values share one line with labels; on desktop each is a column. -->
    <div class="col-start-2 row-start-2 flex items-center justify-end gap-2 whitespace-nowrap text-xs tabular-nums lg:contents lg:text-sm">
      <template v-if="nutrition">
        <span class="font-medium text-slate-800 lg:text-right">
          {{ formatKcal(nutrition.kcal) }}<span class="text-xs text-slate-500 lg:hidden"> kcal</span>
        </span>
        <span class="text-slate-600 lg:text-right"><span class="text-xs text-slate-400 lg:hidden">B </span>{{ formatMacro(nutrition.protein) }}</span>
        <span class="text-slate-600 lg:text-right"><span class="text-xs text-slate-400 lg:hidden">W </span>{{ formatMacro(nutrition.carbs) }}</span>
        <span class="text-slate-600 lg:text-right"><span class="text-xs text-slate-400 lg:hidden">T </span>{{ formatMacro(nutrition.fat) }}</span>
      </template>
      <template v-else>
        <span v-for="n in 4" :key="n" class="text-slate-400 lg:text-right">—</span>
      </template>
    </div>

    <button
      type="button"
      class="col-start-2 row-start-1 self-start justify-self-end rounded p-1 text-slate-300 hover:bg-red-50 hover:text-red-600 lg:col-auto lg:row-auto lg:self-center"
      :aria-label="`Usuń: ${ingredient.name}`"
      title="Usuń składnik"
      @click="emit('remove')"
    >
      <AppIcon name="trash" class="size-4" />
    </button>
  </li>
</template>
