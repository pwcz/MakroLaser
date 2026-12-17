<script setup lang="ts">
import { computed, ref } from 'vue'
import { parseQuantity } from '../domain/quantity'
import type { Product } from '../domain/types'
import AppIcon from './AppIcon.vue'

const props = defineProps<{ products: readonly Product[] }>()
const emit = defineEmits<{ add: [productId: string, quantity: number] }>()

const open = ref(false)
const productId = ref('')
const quantityText = ref('100')

const quantity = computed(() => parseQuantity(quantityText.value))
const unit = computed(() => props.products.find((p) => p.id === productId.value)?.unit ?? '')
const canAdd = computed(() => productId.value !== '' && quantity.value !== null)

function submit(): void {
  if (!canAdd.value || quantity.value === null) return
  emit('add', productId.value, quantity.value)
  close()
}

function close(): void {
  open.value = false
  productId.value = ''
  quantityText.value = '100'
}
</script>

<template>
  <div class="py-2.5">
    <button
      v-if="!open"
      type="button"
      class="flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
      @click="open = true"
    >
      <AppIcon name="plus" class="size-4" />
      Dodaj składnik
    </button>

    <form v-else class="flex flex-wrap items-center gap-2" @submit.prevent="submit" @keydown.esc="close">
      <select
        v-model="productId"
        class="min-w-0 flex-1 rounded border border-slate-200 bg-white px-2 py-1 text-sm focus:border-emerald-500 focus:outline-none sm:max-w-72"
        aria-label="Produkt"
      >
        <option value="" disabled>Wybierz produkt…</option>
        <option v-for="product in products" :key="product.id" :value="product.id">{{ product.name }}</option>
      </select>
      <label class="flex items-center gap-1 text-sm text-slate-500">
        <span class="sr-only">Ilość</span>
        <input
          v-model="quantityText"
          type="text"
          inputmode="decimal"
          class="w-16 rounded border border-slate-200 px-1.5 py-1 text-right text-sm tabular-nums focus:border-emerald-500 focus:outline-none"
          :class="{ 'border-red-400': quantity === null }"
        />
        <span class="w-6 text-xs">{{ unit }}</span>
      </label>
      <button
        type="submit"
        class="rounded-md bg-emerald-600 px-3 py-1 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-40"
        :disabled="!canAdd"
      >
        Dodaj
      </button>
      <button type="button" class="rounded-md px-2 py-1 text-sm text-slate-500 hover:bg-slate-100" @click="close">
        Anuluj
      </button>
    </form>
  </div>
</template>
