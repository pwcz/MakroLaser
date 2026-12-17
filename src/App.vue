<script setup lang="ts">
import { ref } from 'vue'
import AppShell from './components/AppShell.vue'
import MealView from './components/MealView.vue'
import NewMealView from './components/NewMealView.vue'
import ProductsView from './components/ProductsView.vue'
import SettingsView from './components/SettingsView.vue'
import WelcomeView from './components/WelcomeView.vue'
import { useBoard } from './state/useBoard'
import { useRoute } from './state/useRoute'

const { route } = useRoute()
const { saveFailed } = useBoard()
const drawerOpen = ref(false)
</script>

<template>
  <AppShell v-model:drawer-open="drawerOpen">
    <p v-if="saveFailed" class="bg-amber-50 px-4 py-2 text-center text-sm text-amber-800" role="alert">
      Nie udało się zapisać zmian w przeglądarce. Wyeksportuj kopię zapasową, aby ich nie stracić.
    </p>
    <MealView v-if="route.name === 'meal'" :key="route.mealId" :meal-id="route.mealId" />
    <NewMealView v-else-if="route.name === 'new-meal'" />
    <ProductsView v-else-if="route.name === 'products'" />
    <SettingsView v-else-if="route.name === 'settings'" />
    <WelcomeView v-else @open-menu="drawerOpen = true" />
  </AppShell>
</template>
