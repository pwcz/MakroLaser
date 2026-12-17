<script setup lang="ts">
import { ref, watch } from 'vue'
import { parseQuantity, stepQuantity } from '../domain/quantity'
import type { Unit } from '../domain/types'
import { formatQuantity } from '../utils/format'
import AppIcon from './AppIcon.vue'

const props = defineProps<{
  modelValue: number
  step: number
  unit: Unit | null
  label: string
  /** Require a value greater than zero (e.g. serving counts). */
  positive?: boolean
}>()
const emit = defineEmits<{ 'update:modelValue': [value: number] }>()

// The input keeps its own text so that partial input such as "12," is not overwritten while typing.
const draft = ref(formatQuantity(props.modelValue))
const focused = ref(false)

watch(
  () => props.modelValue,
  (value) => {
    if (!focused.value || parseQuantity(draft.value) !== value) draft.value = formatQuantity(value)
  },
)

function isAllowed(value: number | null): value is number {
  return value !== null && (!props.positive || value > 0)
}

function onInput(): void {
  const value = parseQuantity(draft.value)
  if (isAllowed(value)) emit('update:modelValue', value)
}

function onBlur(): void {
  focused.value = false
  draft.value = formatQuantity(props.modelValue)
}

function change(direction: 1 | -1): void {
  emit('update:modelValue', stepQuantity(props.modelValue, props.step, direction))
}
</script>

<template>
  <div class="flex items-center gap-1">
    <button
      type="button"
      class="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
      :aria-label="`Zmniejsz: ${label}`"
      :disabled="positive ? modelValue - step <= 0 : modelValue <= 0"
      @click="change(-1)"
    >
      <AppIcon name="minus" class="size-3.5" />
    </button>
    <input
      v-model="draft"
      type="text"
      inputmode="decimal"
      class="w-14 rounded border border-slate-200 px-1.5 py-1 text-right text-sm tabular-nums focus:border-emerald-500 focus:outline-none"
      :class="{ 'border-red-400': !isAllowed(parseQuantity(draft)) }"
      :aria-label="`Ilość: ${label}`"
      @focus="focused = true"
      @input="onInput"
      @blur="onBlur"
      @keydown.enter="($event.target as HTMLInputElement).blur()"
    />
    <button
      type="button"
      class="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
      :aria-label="`Zwiększ: ${label}`"
      @click="change(1)"
    >
      <AppIcon name="plus" class="size-3.5" />
    </button>
    <span class="w-6 text-xs text-slate-500">{{ unit ?? '' }}</span>
  </div>
</template>
