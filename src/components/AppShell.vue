<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import AppIcon from './AppIcon.vue'
import AppSidebar from './AppSidebar.vue'

/** Dashboard layout: persistent sidebar on desktop, drawer on mobile (below md). */
const drawerOpen = defineModel<boolean>('drawerOpen', { required: true })

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') drawerOpen.value = false
}
onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="flex h-dvh overflow-hidden bg-white text-slate-800">
    <div
      v-if="drawerOpen"
      class="fixed inset-0 z-30 bg-slate-900/50 md:hidden"
      aria-hidden="true"
      @click="drawerOpen = false"
    />

    <aside
      class="fixed inset-y-0 left-0 z-40 w-72 max-w-[85vw] shrink-0 md:static md:z-auto md:block"
      :class="drawerOpen ? 'block' : 'hidden'"
    >
      <AppSidebar @navigate="drawerOpen = false" />
    </aside>

    <div class="flex min-w-0 flex-1 flex-col">
      <header class="flex items-center gap-3 border-b border-slate-200 px-3 py-2 md:hidden">
        <button
          type="button"
          class="rounded-md p-1.5 text-slate-600 hover:bg-slate-100"
          aria-label="Otwórz menu"
          @click="drawerOpen = true"
        >
          <AppIcon name="menu" class="size-5" />
        </button>
        <span class="text-sm font-semibold tracking-[0.2em] text-slate-900">MAKROLASER</span>
      </header>

      <main class="flex-1 overflow-y-auto">
        <slot />
      </main>
    </div>
  </div>
</template>
