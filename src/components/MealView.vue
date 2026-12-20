<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { alternativeChoices } from '../domain/meals'
import { mealServingTotals } from '../domain/nutrition'
import type { Meal } from '../domain/types'
import { formatKcal, formatQuantity, pluralize } from '../utils/format'
import { useBoard } from '../state/useBoard'
import { useRoute } from '../state/useRoute'
import AddIngredient from './AddIngredient.vue'
import AppIcon from './AppIcon.vue'
import IngredientRow from './IngredientRow.vue'
import MealSummary from './MealSummary.vue'
import QuantityInput from './QuantityInput.vue'

const props = defineProps<{ mealId: string }>()

const board = useBoard()
const { goHome } = useRoute()

const meal = computed(() => board.findMeal(props.mealId))
const categoryName = computed(() => board.categories.find((c) => c.id === meal.value?.categoryId)?.name ?? '')
const totals = computed(() => (meal.value ? mealServingTotals(meal.value, board.productIndex.value) : null))
const isMultiServing = computed(() => (totals.value?.servings ?? 1) !== 1)
const servingsText = computed(() => {
  const servings = totals.value?.servings ?? 1
  // Polish plural rules only cover whole numbers; decimals always use "porcji".
  return Number.isInteger(servings)
    ? pluralize(servings, 'porcja', 'porcje', 'porcji')
    : `${formatQuantity(servings)} porcji`
})
const canReset = computed(() => board.canResetMeal(props.mealId))

/**
 * Edit mode for ingredients (spec 007, R0): off by default, not saved, off again for another meal.
 * "Anuluj" puts the meal back as it was when edit mode started; "Gotowe" keeps the changes.
 */
const editing = ref(false)
let mealBeforeEdit: Meal | undefined

function startEditing(): void {
  mealBeforeEdit = board.snapshotMeal(props.mealId)
  editing.value = true
}

function finishEditing(): void {
  editing.value = false
  mealBeforeEdit = undefined
}

function cancelEditing(): void {
  if (mealBeforeEdit) board.restoreMeal(mealBeforeEdit)
  finishEditing()
}

watch(() => props.mealId, finishEditing)

// Meals created in the app (not in the seed data) can be renamed and deleted.
const isUserMeal = computed(() => board.isUserMeal(props.mealId))

function reset(): void {
  if (window.confirm('Przywrócić domyślne składniki, ilości i produkty tego posiłku?')) board.resetMeal(props.mealId)
}

const editingName = ref(false)
const nameDraft = ref('')
const nameInput = ref<HTMLInputElement | null>(null)

async function startRename(): Promise<void> {
  nameDraft.value = meal.value?.name ?? ''
  editingName.value = true
  await nextTick()
  nameInput.value?.select()
}

function saveName(): void {
  if (board.renameMeal(props.mealId, nameDraft.value)) editingName.value = false
}

function deleteMeal(): void {
  if (!meal.value) return
  if (!window.confirm(`Usunąć posiłek „${meal.value.name}”? Tej operacji nie można cofnąć.`)) return
  if (board.deleteMeal(props.mealId)) goHome()
}
</script>

<template>
  <div v-if="meal && totals" class="mx-auto max-w-4xl px-4 pb-10 md:px-8">
    <header class="pt-6">
      <p class="text-xs font-medium uppercase tracking-wider text-emerald-700">{{ categoryName }}</p>
      <form v-if="editingName" class="mt-1 flex flex-wrap items-center gap-2" @submit.prevent="saveName">
        <input
          ref="nameInput"
          v-model="nameDraft"
          type="text"
          class="min-w-0 flex-1 rounded border border-slate-300 px-2 py-0.5 text-2xl font-semibold text-slate-900 focus:border-emerald-500 focus:outline-none"
          :class="{ 'border-red-400': nameDraft.trim() === '' }"
          aria-label="Nazwa posiłku"
          @keydown.esc="editingName = false"
        />
        <button
          type="submit"
          class="rounded-md bg-emerald-600 px-3 py-1 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-40"
          :disabled="nameDraft.trim() === ''"
        >
          Zapisz
        </button>
        <button type="button" class="rounded-md px-2 py-1 text-sm text-slate-500 hover:bg-slate-100" @click="editingName = false">
          Anuluj
        </button>
      </form>
      <div v-else class="mt-1 flex items-center gap-2">
        <h1 class="text-2xl font-semibold text-slate-900">{{ meal.name }}</h1>
        <button
          v-if="isUserMeal"
          type="button"
          class="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          aria-label="Zmień nazwę posiłku"
          title="Zmień nazwę"
          @click="startRename"
        >
          <AppIcon name="edit" class="size-4" />
        </button>
      </div>
    </header>

    <!-- Sticky so the meal totals stay visible while editing a long ingredient list. -->
    <div class="sticky top-0 z-10 -mx-4 border-b border-slate-200 bg-white/95 px-4 py-4 backdrop-blur md:-mx-8 md:px-8">
      <div class="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <p v-if="isMultiServing" class="mb-1 text-xs font-medium text-emerald-700">
            1 porcja z {{ formatQuantity(totals.servings) }} porcji
          </p>
          <MealSummary :totals="totals.perServing" />
        </div>
        <div class="text-xs text-slate-500">
          <span class="mb-1 block">Liczba porcji</span>
          <QuantityInput
            :model-value="totals.servings"
            :step="1"
            :unit="null"
            label="liczba porcji"
            positive
            @update:model-value="board.setServings(meal.id, $event)"
          />
        </div>
      </div>
      <p v-if="isMultiServing" class="mt-2 text-xs text-slate-500">
        Cały przepis ({{ servingsText }}): {{ formatKcal(totals.whole.nutrition.kcal) }} kcal ·
        {{ formatKcal(totals.whole.weight) }} g
      </p>
      <p v-if="totals.whole.missingIngredientIds.length > 0" class="mt-2 text-xs text-red-600">
        Niektóre składniki wskazują na nieistniejący produkt i nie są wliczone do sumy.
      </p>
    </div>

    <section class="mt-6" aria-labelledby="ingredients-heading">
      <h2 id="ingredients-heading" class="text-xs font-semibold uppercase tracking-wider text-slate-500">Składniki</h2>
      <p v-if="isMultiServing" class="mt-1 text-xs text-slate-500">
        Ilości dotyczą całego przepisu ({{ servingsText }}), kalorie i makroskładniki – jednej porcji.
      </p>

      <div
        class="mt-2 hidden grid-cols-[minmax(0,1fr)_9.5rem_3.5rem_3.5rem_3.5rem_3.5rem_1.75rem] gap-x-3 border-b border-slate-200 pb-1.5 text-xs text-slate-400 lg:grid"
      >
        <span>Produkt</span>
        <span class="pl-7">Ilość</span>
        <span class="text-right">kcal</span>
        <span class="text-right">B</span>
        <span class="text-right">W</span>
        <span class="text-right">T</span>
        <span />
      </div>

      <ul class="divide-y divide-slate-100 border-b border-slate-100">
        <IngredientRow
          v-for="ingredient in meal.ingredients"
          :key="ingredient.id"
          :ingredient="ingredient"
          :products="board.productIndex.value"
          :servings="totals.servings"
          :editing="editing"
          :alternative-choices="alternativeChoices(ingredient, board.sortedProducts.value, board.productIndex.value)"
          @update:quantity="board.setQuantity(meal.id, ingredient.id, $event)"
          @select-product="board.selectProduct(meal.id, ingredient.id, $event)"
          @remove="board.removeIngredient(meal.id, ingredient.id)"
          @add-alternative="board.addAlternative(meal.id, ingredient.id, $event)"
          @remove-alternative="board.removeAlternative(meal.id, ingredient.id, $event)"
        />
        <li v-if="meal.ingredients.length === 0" class="py-4 text-sm text-slate-500">Ten posiłek nie ma składników.</li>
      </ul>

      <!-- Edit controls stay hidden until "Edytuj składniki" is pressed (spec 007, R0). -->
      <div class="flex flex-wrap items-start justify-between gap-x-3">
        <AddIngredient
          v-if="editing"
          class="min-w-0 flex-1"
          :products="board.sortedProducts.value"
          @add="(productId, quantity) => board.addIngredient(meal!.id, productId, quantity)"
        />
        <div class="ml-auto flex items-center gap-1 py-2.5">
          <button
            v-if="editing"
            type="button"
            class="rounded-md px-2 py-1 text-sm text-slate-500 hover:bg-slate-100"
            @click="cancelEditing"
          >
            Anuluj
          </button>
          <button
            type="button"
            class="flex items-center gap-1.5 rounded-md px-2 py-1 text-sm"
            :class="editing ? 'font-medium text-emerald-700 hover:bg-emerald-50' : 'text-slate-500 hover:bg-slate-100'"
            :aria-pressed="editing"
            @click="editing ? finishEditing() : startEditing()"
          >
            <AppIcon v-if="!editing" name="edit" class="size-4" />
            {{ editing ? 'Gotowe' : 'Edytuj składniki' }}
          </button>
        </div>
      </div>
    </section>

    <footer class="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
      <p>* Szacunkowa waga składników przed obróbką (1 ml liczony jako 1 g).</p>
      <button
        v-if="canReset"
        type="button"
        class="flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1.5 text-slate-600 hover:bg-slate-50"
        @click="reset"
      >
        <AppIcon name="reset" class="size-3.5" />
        Przywróć domyślne wartości
      </button>
      <button
        v-if="isUserMeal"
        type="button"
        class="flex items-center gap-1.5 rounded-md border border-red-200 px-2.5 py-1.5 text-red-700 hover:bg-red-50"
        @click="deleteMeal"
      >
        <AppIcon name="trash" class="size-3.5" />
        Usuń posiłek
      </button>
    </footer>
  </div>

  <div v-else class="mx-auto max-w-xl px-4 py-16 text-center">
    <p class="text-slate-600">Nie znaleziono tego posiłku.</p>
    <button type="button" class="mt-3 text-sm font-medium text-emerald-700 hover:underline" @click="goHome">
      Wróć do strony głównej
    </button>
  </div>
</template>
