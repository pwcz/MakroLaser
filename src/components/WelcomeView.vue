<script setup lang="ts">
import logoUrl from '../makrolaser-logo.png'

const emit = defineEmits<{ 'open-menu': [] }>()
</script>

<template>
  <div class="flex h-full items-center justify-center px-6 py-16">
    <div class="max-w-sm text-center">
      <img :src="logoUrl" alt="MakroLaser" class="mx-auto mb-6 w-56 rounded-3xl sm:w-64" />
      <h1 class="text-xl font-semibold text-slate-900">Witaj w MakroLaser</h1>
      <p class="mt-2 text-sm text-slate-500">
        Wybierz posiłek z menu bocznego, aby zobaczyć jego składniki oraz kalorie i makroskładniki.
      </p>
      <button
        type="button"
        class="mt-5 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 md:hidden"
        @click="emit('open-menu')"
      >
        Otwórz menu
      </button>
    </div>
  </div>
</template>
