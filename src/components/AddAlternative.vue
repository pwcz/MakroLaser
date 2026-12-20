<script setup lang="ts">
import { ref } from 'vue'
import type { Product } from '../domain/types'
import AppIcon from './AppIcon.vue'

/** Inline picker that adds a product as an alternative of one ingredient (spec 007). */
const props = defineProps<{
  /** Products that may be added: same unit, not in the ingredient yet (alternativeChoices). */
  choices: readonly Product[]
  ingredientName: string
}>()
const emit = defineEmits<{ add: [productId: string] }>()

const open = ref(false)
const productId = ref('')

function submit(): void {
  if (!props.choices.some((p) => p.id === productId.value)) return
  emit('add', productId.value)
  close()
}

function close(): void {
  open.value = false
  productId.value = ''
}
</script>

<template>
  <button
    v-if="!open"
    type="button"
    class="mt-0.5 flex items-center gap-1 rounded px-1 py-0.5 text-xs text-emerald-700 hover:bg-emerald-50"
    :aria-label="`Dodaj alternatywę: ${ingredientName}`"
    @click="open = true"
  >
    <AppIcon name="plus" class="size-3" />
    Dodaj alternatywę
  </button>

  <form v-else class="mt-1 flex flex-wrap items-center gap-1.5" @submit.prevent="submit" @keydown.esc="close">
    <template v-if="choices.length > 0">
      <select
        v-model="productId"
        class="min-w-0 flex-1 rounded border border-slate-200 bg-white py-0.5 pl-1.5 pr-6 text-xs text-slate-700 focus:border-emerald-500 focus:outline-none sm:max-w-64"
        :aria-label="`Alternatywa: ${ingredientName}`"
      >
        <option value="" disabled>Wybierz produkt…</option>
        <option v-for="product in choices" :key="product.id" :value="product.id">{{ product.name }}</option>
      </select>
      <button
        type="submit"
        class="rounded bg-emerald-600 px-2 py-0.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-40"
        :disabled="productId === ''"
      >
        Dodaj
      </button>
    </template>
    <span v-else class="text-xs text-slate-500">Brak innych produktów o tej samej jednostce</span>
    <button type="button" class="rounded px-1.5 py-0.5 text-xs text-slate-500 hover:bg-slate-100" @click="close">
      Anuluj
    </button>
  </form>
</template>
