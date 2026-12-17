<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { mealServingTotals } from '../domain/nutrition'
import { parseQuantity } from '../domain/quantity'
import { isValidServings } from '../domain/meals'
import { createMealFromRecipe, type RecipeInput } from '../domain/recipe'
import type { CategoryId } from '../domain/types'
import { useBoard } from '../state/useBoard'
import { useRoute } from '../state/useRoute'
import { formatQuantity } from '../utils/format'
import AppIcon from './AppIcon.vue'
import MealSummary from './MealSummary.vue'

const board = useBoard()
const { goToMeal, goHome } = useRoute()

interface IngredientRowDraft {
  key: number
  productId: string
  /** Quantity for the whole recipe, as typed. */
  quantityText: string
}

let nextKey = 1
const newRow = (): IngredientRowDraft => ({ key: nextKey++, productId: '', quantityText: '' })

const form = reactive({
  name: '',
  categoryId: 'breakfast' as CategoryId,
  servingsText: '1',
  rows: [newRow()],
})
const submitted = ref(false)

const servings = computed(() => parseQuantity(form.servingsText))
const servingsValid = computed(() => servings.value !== null && isValidServings(servings.value))

// Completely empty rows are ignored, so a spare row at the end does not block saving.
const filledRows = computed(() => form.rows.filter((row) => row.productId !== '' || row.quantityText.trim() !== ''))

const recipe = computed<RecipeInput>(() => ({
  name: form.name,
  categoryId: form.categoryId,
  servings: servings.value ?? Number.NaN,
  ingredients: filledRows.value.map((row) => ({
    productId: row.productId,
    totalQuantity: parseQuantity(row.quantityText) ?? Number.NaN,
  })),
}))

const result = computed(() =>
  createMealFromRecipe(recipe.value, board.productIndex.value, board.state.value.meals.map((m) => m.id)),
)
const preview = computed(() =>
  result.value.ok ? mealServingTotals(result.value.meal, board.productIndex.value).perServing : null,
)

function unitOf(row: IngredientRowDraft): string {
  return board.productIndex.value.get(row.productId)?.unit ?? ''
}

function perServingText(row: IngredientRowDraft): string {
  const total = parseQuantity(row.quantityText)
  if (total === null || !servingsValid.value || servings.value === null) return ''
  return `${formatQuantity(total / servings.value)} ${unitOf(row)}`.trim()
}

function removeRow(key: number): void {
  form.rows = form.rows.filter((row) => row.key !== key)
  if (form.rows.length === 0) form.rows.push(newRow())
}

function submit(): void {
  submitted.value = true
  // Read the result once: after addMeal it is recomputed and would pick a new unique id.
  const current = result.value
  if (!current.ok) return
  board.addMeal(current.meal)
  goToMeal(current.meal.id)
}

const inputClass =
  'rounded border border-slate-200 bg-white px-2 py-1 text-sm focus:border-emerald-500 focus:outline-none'
</script>

<template>
  <form class="mx-auto max-w-3xl px-4 pb-10 pt-6 md:px-8" novalidate @submit.prevent="submit">
    <h1 class="text-2xl font-semibold text-slate-900">Nowy posiłek</h1>
    <p class="mt-1 text-sm text-slate-500">
      Wpisz ilości składników dla <strong class="font-medium text-slate-700">całego przepisu</strong> i liczbę porcji.
      Kalorie i makroskładniki będą pokazywane dla <strong class="font-medium text-slate-700">jednej porcji</strong>.
      Liczbę porcji możesz później zmienić w widoku posiłku.
    </p>

    <div class="mt-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_10rem_9rem]">
      <label class="block text-xs text-slate-500">
        Nazwa
        <input
          v-model="form.name"
          type="text"
          :class="[inputClass, { 'border-red-400': submitted && form.name.trim() === '' }]"
          class="mt-0.5 w-full"
          placeholder="np. Indyk z ryżem"
        />
      </label>
      <label class="block text-xs text-slate-500">
        Kategoria
        <select v-model="form.categoryId" :class="inputClass" class="mt-0.5 w-full">
          <option v-for="category in board.categories" :key="category.id" :value="category.id">{{ category.name }}</option>
        </select>
      </label>
      <label class="block text-xs text-slate-500">
        Liczba porcji w przepisie
        <input
          v-model="form.servingsText"
          type="text"
          inputmode="decimal"
          :class="[inputClass, { 'border-red-400': !servingsValid }]"
          class="mt-0.5 w-full text-right tabular-nums"
        />
      </label>
    </div>
    <p class="mt-1 text-xs" :class="servingsValid ? 'text-slate-400' : 'text-red-600'">
      {{
        servingsValid
          ? 'Jeśli wpisujesz ilości od razu dla jednej porcji, zostaw 1.'
          : 'Liczba porcji musi być liczbą większą od zera.'
      }}
    </p>

    <section class="mt-6" aria-labelledby="recipe-ingredients">
      <h2 id="recipe-ingredients" class="text-xs font-semibold uppercase tracking-wider text-slate-500">
        Składniki – ilości na cały przepis
      </h2>

      <div class="mt-2 hidden grid-cols-[minmax(0,1fr)_7.5rem_7rem_1.75rem] gap-x-3 border-b border-slate-200 pb-1.5 text-xs text-slate-400 sm:grid">
        <span>Produkt</span>
        <span class="text-right">Cały przepis</span>
        <span class="text-right">Na 1 porcję</span>
        <span />
      </div>

      <ul class="divide-y divide-slate-100 border-b border-slate-100">
        <li
          v-for="(row, index) in form.rows"
          :key="row.key"
          class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 py-2 sm:grid-cols-[minmax(0,1fr)_7.5rem_7rem_1.75rem]"
        >
          <select
            v-model="row.productId"
            :class="[inputClass, { 'border-red-400': submitted && row.productId === '' && row.quantityText.trim() !== '' }]"
            class="col-span-2 min-w-0 sm:col-span-1"
            :aria-label="`Produkt, składnik ${index + 1}`"
          >
            <option value="" disabled>Wybierz produkt…</option>
            <option v-for="product in board.sortedProducts.value" :key="product.id" :value="product.id">
              {{ product.name }}
            </option>
          </select>

          <label class="flex items-center justify-end gap-1">
            <span class="sr-only">Ilość na cały przepis, składnik {{ index + 1 }}</span>
            <input
              v-model="row.quantityText"
              type="text"
              inputmode="decimal"
              :class="[
                inputClass,
                {
                  'border-red-400':
                    (row.quantityText.trim() !== '' && parseQuantity(row.quantityText) === null) ||
                    (submitted && row.productId !== '' && row.quantityText.trim() === ''),
                },
              ]"
              class="w-20 text-right tabular-nums"
            />
            <span class="w-6 text-xs text-slate-500">{{ unitOf(row) }}</span>
          </label>

          <span class="text-right text-sm tabular-nums text-slate-600">
            <span class="text-xs text-slate-400 sm:hidden">1 porcja: </span>{{ perServingText(row) || '—' }}
          </span>

          <button
            type="button"
            class="col-start-2 row-start-1 justify-self-end rounded p-1 text-slate-300 hover:bg-red-50 hover:text-red-600 sm:col-auto sm:row-auto"
            :aria-label="`Usuń składnik ${index + 1}`"
            title="Usuń składnik"
            @click="removeRow(row.key)"
          >
            <AppIcon name="trash" class="size-4" />
          </button>
        </li>
      </ul>

      <button
        type="button"
        class="mt-2 flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
        @click="form.rows.push(newRow())"
      >
        <AppIcon name="plus" class="size-4" />
        Dodaj składnik
      </button>
      <p class="mt-1 px-2 text-xs text-slate-400">Brakuje produktu? Dodaj go najpierw w zakładce „Produkty”.</p>
    </section>

    <section class="mt-6 rounded-md border border-slate-200 px-4 py-3" aria-labelledby="serving-preview">
      <h2 id="serving-preview" class="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
        Jedna porcja – podgląd
      </h2>
      <MealSummary v-if="preview" :totals="preview" />
      <p v-else class="text-sm text-slate-400">Uzupełnij nazwę, liczbę porcji i składniki, aby zobaczyć podgląd.</p>
    </section>

    <div v-if="submitted && !result.ok" class="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
      <ul class="list-disc pl-5">
        <li v-for="error in result.errors" :key="error">{{ error }}</li>
      </ul>
    </div>

    <div class="mt-5 flex gap-2">
      <button type="submit" class="rounded-md bg-emerald-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-emerald-700">
        Utwórz posiłek
      </button>
      <button type="button" class="rounded-md px-3 py-1.5 text-sm text-slate-500 hover:bg-slate-100" @click="goHome">
        Anuluj
      </button>
    </div>
  </form>
</template>
