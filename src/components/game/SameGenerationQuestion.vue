<template>
  <AnchorOptionsQuestion
    :anchor="roundData.anchor"
    :options="roundData.options"
    :question-text="`Who was born in the same generation as ${roundData.anchor.name}? (within ~20 years)`"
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
