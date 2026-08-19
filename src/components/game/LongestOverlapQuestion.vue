<template>
  <AnchorOptionsQuestion
    :anchor="roundData.anchor"
    :options="roundData.options"
    :question-text="`Whose lifetime overlapped most with ${roundData.anchor.name}?`"
    @answer="$emit('answer', $event)"
  />
</template>

<script setup>
import AnchorOptionsQuestion from '@/components/game/AnchorOptionsQuestion.vue'

defineProps({
  roundData: { type: Object, required: true },
})

defineEmits(['answer'])
</script>
