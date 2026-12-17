<script setup lang="ts">
import { computed, reactive } from 'vue'
import { parseQuantity } from '../domain/quantity'
import type { NutritionValues, Product, Unit } from '../domain/types'
import type { ProductInput } from '../state/useBoard'
import { formatQuantity } from '../utils/format'

const props = defineProps<{
  product?: Product
  /** Unit cannot change while the product is used in a meal. */
  unitLocked?: boolean
  submitLabel: string
}>()
const emit = defineEmits<{ save: [input: ProductInput]; cancel: [] }>()

const fields: Array<{ key: keyof NutritionValues; label: string }> = [
  { key: 'kcal', label: 'kcal' },
  { key: 'protein', label: 'Białko' },
  { key: 'carbs', label: 'Węglowodany' },
  { key: 'fat', label: 'Tłuszcz' },
]

const toText = (value: number | undefined): string => (value === undefined ? '' : formatQuantity(value))

const form = reactive({
  name: props.product?.name ?? '',
  unit: (props.product?.unit ?? 'g') as Unit,
  kcal: toText(props.product?.per100.kcal),
  protein: toText(props.product?.per100.protein),
  carbs: toText(props.product?.per100.carbs),
  fat: toText(props.product?.per100.fat),
})

const parsed = computed(() => ({
  kcal: parseQuantity(form.kcal),
  protein: parseQuantity(form.protein),
  carbs: parseQuantity(form.carbs),
  fat: parseQuantity(form.fat),
}))
const nameValid = computed(() => form.name.trim() !== '')
const valid = computed(() => nameValid.value && Object.values(parsed.value).every((v) => v !== null))

function submit(): void {
  const { kcal, protein, carbs, fat } = parsed.value
  if (!valid.value || kcal === null || protein === null || carbs === null || fat === null) return
  emit('save', { name: form.name.trim(), unit: form.unit, per100: { kcal, protein, carbs, fat } })
}

const inputClass =
  'w-full rounded border border-slate-200 bg-white px-2 py-1 text-sm focus:border-emerald-500 focus:outline-none'
</script>

<template>
  <form class="rounded-md border border-slate-200 bg-slate-50 p-3" @submit.prevent="submit" @keydown.esc="emit('cancel')">
    <div class="grid grid-cols-2 gap-3 sm:grid-cols-[minmax(0,1fr)_5.5rem]">
      <label class="col-span-2 block text-xs text-slate-500 sm:col-span-1">
        Nazwa
        <input v-model="form.name" type="text" :class="inputClass" class="mt-0.5" autofocus />
      </label>
      <label class="block text-xs text-slate-500">
        Jednostka
        <select v-model="form.unit" :class="inputClass" class="mt-0.5" :disabled="unitLocked">
          <option value="g">g</option>
          <option value="ml">ml</option>
        </select>
      </label>
    </div>
    <p v-if="unitLocked" class="mt-1 text-xs text-slate-400">
      Jednostki nie można zmienić, ponieważ produkt jest używany w posiłkach.
    </p>

    <fieldset class="mt-3">
      <legend class="text-xs text-slate-500">Wartości na 100 {{ form.unit }}</legend>
      <div class="mt-0.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <label v-for="field in fields" :key="field.key" class="block text-xs text-slate-500">
          {{ field.label }}
          <input
            v-model="form[field.key]"
            type="text"
            inputmode="decimal"
            :class="[inputClass, { 'border-red-400': form[field.key] !== '' && parsed[field.key] === null }]"
            class="mt-0.5 text-right tabular-nums"
          />
        </label>
      </div>
    </fieldset>

    <div class="mt-3 flex gap-2">
      <button
        type="submit"
        class="rounded-md bg-emerald-600 px-3 py-1 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-40"
        :disabled="!valid"
      >
        {{ submitLabel }}
      </button>
      <button type="button" class="rounded-md px-2 py-1 text-sm text-slate-500 hover:bg-slate-100" @click="emit('cancel')">
        Anuluj
      </button>
    </div>
  </form>
</template>
