<template>
  <div class="min-h-screen bg-gradient-to-br from-parchment-100 via-parchment-50 to-parchment-200 relative">
    <div
      class="fixed inset-0 opacity-[0.03] pointer-events-none mix-blend-multiply z-0"
      :style="{ backgroundImage: textureDataUrl }"
    ></div>

    <router-view v-slot="{ Component }">
      <transition name="fade" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { usePeopleStore } from './stores/people'

const textureDataUrl = "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E\")"

const peopleStore = usePeopleStore()

onMounted(async () => {
  try {
    await peopleStore.loadPeople()
  } catch (error) {
    console.error('Error loading people data:', error)
  }
})
</script>

<style scoped>
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
</style>
