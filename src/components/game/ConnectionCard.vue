<template>
  <div class="bg-accent-teal/10 rounded-2xl p-5 border border-accent-teal/20">
    <div class="flex items-start gap-3">
      <Lightbulb :size="20" class="text-accent-copper mt-0.5 flex-shrink-0" />
      <p class="text-ink-700 text-sm leading-relaxed">{{ connectionText }}</p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Lightbulb } from 'lucide-vue-next'
import { getConnection } from '@/utils/connections'

const props = defineProps({
  personA: { type: Object, required: true },
  personB: { type: Object, required: true },
  timeGap: { type: Object, required: true },
})

const connectionText = computed(() =>
  getConnection(props.personA, props.personB, props.timeGap)
)
</script>
