<script setup lang="ts">
import { ref } from 'vue'
import { parseStateJson, serializeState } from '../state/storage'
import { useBoard } from '../state/useBoard'
import { pluralize } from '../utils/format'
import AppIcon from './AppIcon.vue'

const board = useBoard()

const message = ref<{ kind: 'success' | 'error'; text: string; details?: string[] } | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)

function exportJson(): void {
  const blob = new Blob([serializeState(board.state.value)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `makrolaser-${new Date().toISOString().slice(0, 10)}.json`
  link.click()
  URL.revokeObjectURL(url)
  message.value = { kind: 'success', text: 'Wyeksportowano konfigurację do pliku JSON.' }
}

async function importJson(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = '' // allow choosing the same file again
  if (!file) return

  const result = parseStateJson(await file.text())
  if (!result.ok) {
    message.value = { kind: 'error', text: 'Nie zaimportowano pliku – zawiera błędy:', details: result.errors }
    return
  }
  if (!window.confirm('Import zastąpi wszystkie bieżące produkty, posiłki i ustawienia. Kontynuować?')) return

  board.replaceState(result.state)
  message.value = {
    kind: 'success',
    text: `Zaimportowano konfigurację: ${pluralize(result.state.products.length, 'produkt', 'produkty', 'produktów')}, ${pluralize(result.state.meals.length, 'posiłek', 'posiłki', 'posiłków')}.`,
  }
}

function resetAll(): void {
  if (
    !window.confirm(
      'Przywrócić konfigurację początkową? Wszystkie zmiany, w tym własne produkty, zostaną usunięte. ' +
        'Jeśli chcesz je zachować, najpierw wyeksportuj kopię zapasową.',
    )
  ) {
    return
  }
  board.resetAll()
  message.value = { kind: 'success', text: 'Przywrócono konfigurację początkową.' }
}

const buttonClass =
  'flex items-center gap-1.5 rounded-md border border-slate-200 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50'
</script>

<template>
  <div class="mx-auto max-w-2xl px-4 pb-10 pt-6 md:px-8">
    <h1 class="text-2xl font-semibold text-slate-900">Ustawienia</h1>
    <p class="mt-1 text-sm text-slate-500">
      Wszystkie zmiany są zapisywane automatycznie w tej przeglądarce.
    </p>

    <div
      v-if="message"
      class="mt-5 rounded-md px-3 py-2 text-sm"
      :class="message.kind === 'success' ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'"
      role="status"
    >
      <p>{{ message.text }}</p>
      <ul v-if="message.details" class="mt-1 list-disc pl-5 text-xs">
        <li v-for="detail in message.details" :key="detail">{{ detail }}</li>
      </ul>
    </div>

    <section class="mt-6 border-t border-slate-200 pt-5">
      <h2 class="text-sm font-semibold text-slate-800">Kopia zapasowa</h2>
      <p class="mt-1 text-sm text-slate-500">
        Plik JSON zawiera produkty, posiłki, ilości i wybrane produkty. Możesz go wczytać na innym urządzeniu.
      </p>
      <div class="mt-3 flex flex-wrap gap-2">
        <button type="button" :class="buttonClass" @click="exportJson">
          <AppIcon name="download" class="size-4" />
          Eksportuj JSON
        </button>
        <button type="button" :class="buttonClass" @click="fileInput?.click()">
          <AppIcon name="upload" class="size-4" />
          Importuj JSON
        </button>
        <input ref="fileInput" type="file" accept="application/json,.json" class="hidden" @change="importJson" />
      </div>
    </section>

    <section class="mt-6 border-t border-slate-200 pt-5">
      <h2 class="text-sm font-semibold text-slate-800">Konfiguracja początkowa</h2>
      <p class="mt-1 text-sm text-slate-500">
        Przywraca początkowe produkty i posiłki. Własne produkty i wszystkie zmiany zostaną usunięte.
      </p>
      <button
        type="button"
        class="mt-3 flex items-center gap-1.5 rounded-md border border-red-200 px-3 py-1.5 text-sm text-red-700 hover:bg-red-50"
        @click="resetAll"
      >
        <AppIcon name="reset" class="size-4" />
        Przywróć konfigurację początkową
      </button>
    </section>
  </div>
</template>
