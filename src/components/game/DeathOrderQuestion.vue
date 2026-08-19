<template>
  <div class="w-full max-w-lg flex flex-col items-center">
    <p class="text-ink-300 text-sm mb-6">Order these people by when they died (earliest first)</p>
    <OrderablePersonList :people="roundData.people" @answer="$emit('answer', $event)" />
  </div>
</template>

<script setup>
import OrderablePersonList from '@/components/game/OrderablePersonList.vue'

defineProps({
  roundData: { type: Object, required: true },
})

defineEmits(['answer'])
</script>
