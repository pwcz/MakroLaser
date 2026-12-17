<script setup lang="ts">
import { ref } from 'vue'
import { useBoard, type ProductInput } from '../state/useBoard'
import { formatKcal, formatMacro } from '../utils/format'
import AppIcon from './AppIcon.vue'
import ProductForm from './ProductForm.vue'

const board = useBoard()

const adding = ref(false)
const editingId = ref<string | null>(null)

function usageText(productId: string): string {
  const names = [...new Set(board.productUsage(productId).map((u) => u.mealName))]
  return names.join(', ')
}

function deleteHint(productId: string): string {
  if (!board.productIndex.value.get(productId)?.isCustom) return 'Produktów początkowych nie można usuwać'
  if (board.productUsage(productId).length > 0) return `Produkt jest używany: ${usageText(productId)}`
  return 'Usuń produkt'
}

function add(input: ProductInput): void {
  board.addProduct(input)
  adding.value = false
}

function save(productId: string, input: ProductInput): void {
  if (board.updateProduct(productId, input)) editingId.value = null
}

function remove(productId: string, name: string): void {
  if (window.confirm(`Usunąć produkt „${name}”?`)) board.deleteProduct(productId)
}
</script>

<template>
  <div class="mx-auto max-w-4xl px-4 pb-10 pt-6 lg:px-8">
    <header class="flex items-start justify-between gap-4">
      <div>
        <h1 class="text-2xl font-semibold text-slate-900">Produkty</h1>
        <p class="mt-1 text-sm text-slate-500">
          Wartości odżywcze na 100 g lub 100 ml. Zmiany są widoczne od razu we wszystkich posiłkach.
        </p>
      </div>
      <button
        v-if="!adding"
        type="button"
        class="flex shrink-0 items-center gap-1.5 rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
        @click="adding = true; editingId = null"
      >
        <AppIcon name="plus" class="size-4" />
        Dodaj produkt
      </button>
    </header>

    <ProductForm v-if="adding" class="mt-4" submit-label="Dodaj produkt" @save="add" @cancel="adding = false" />

    <div
      class="mt-6 hidden grid-cols-[minmax(0,1fr)_2.5rem_3.5rem_3.5rem_3.5rem_3.5rem_4rem] gap-x-3 border-b border-slate-200 pb-1.5 text-xs text-slate-400 lg:grid"
    >
      <span>Nazwa</span>
      <span>Jedn.</span>
      <span class="text-right">kcal</span>
      <span class="text-right">B</span>
      <span class="text-right">W</span>
      <span class="text-right">T</span>
      <span />
    </div>

    <ul class="mt-4 divide-y divide-slate-100 border-b border-slate-100 lg:mt-0">
      <li v-for="product in board.sortedProducts.value" :key="product.id" class="py-2.5">
        <ProductForm
          v-if="editingId === product.id"
          :product="product"
          :unit-locked="board.productUsage(product.id).length > 0"
          submit-label="Zapisz"
          @save="save(product.id, $event)"
          @cancel="editingId = null"
        />
        <div
          v-else
          class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 lg:grid-cols-[minmax(0,1fr)_2.5rem_3.5rem_3.5rem_3.5rem_3.5rem_4rem]"
        >
          <div class="min-w-0">
            <div class="flex items-center gap-2 text-sm font-medium text-slate-800">
              <span class="truncate">{{ product.name }}</span>
              <span v-if="product.isCustom" class="shrink-0 rounded bg-emerald-50 px-1.5 text-[11px] font-normal text-emerald-700">
                własny
              </span>
            </div>
            <div class="truncate text-xs text-slate-400">{{ usageText(product.id) || 'Nieużywany' }}</div>
          </div>

          <div class="col-start-1 row-start-2 flex gap-3 whitespace-nowrap text-xs tabular-nums text-slate-600 lg:contents lg:text-sm">
            <span class="text-slate-500">{{ product.unit }}<span class="lg:hidden"> ·</span></span>
            <span class="font-medium text-slate-800 lg:text-right">
              {{ formatKcal(product.per100.kcal) }}<span class="text-slate-500 lg:hidden"> kcal</span>
            </span>
            <span class="lg:text-right"><span class="text-slate-400 lg:hidden">B </span>{{ formatMacro(product.per100.protein) }}</span>
            <span class="lg:text-right"><span class="text-slate-400 lg:hidden">W </span>{{ formatMacro(product.per100.carbs) }}</span>
            <span class="lg:text-right"><span class="text-slate-400 lg:hidden">T </span>{{ formatMacro(product.per100.fat) }}</span>
          </div>

          <div class="col-start-2 row-span-2 row-start-1 flex justify-end gap-0.5 lg:col-auto lg:row-auto lg:row-span-1">
            <button
              type="button"
              class="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              :aria-label="`Edytuj: ${product.name}`"
              title="Edytuj produkt"
              @click="editingId = product.id; adding = false"
            >
              <AppIcon name="edit" class="size-4" />
            </button>
            <button
              type="button"
              class="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:pointer-events-none disabled:opacity-25"
              :aria-label="`Usuń: ${product.name}`"
              :title="deleteHint(product.id)"
              :disabled="!board.canDeleteProduct(product.id)"
              @click="remove(product.id, product.name)"
            >
              <AppIcon name="trash" class="size-4" />
            </button>
          </div>
        </div>
      </li>
    </ul>
  </div>
</template>
