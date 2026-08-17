<template>
  <div
    class="bg-white/70 rounded-2xl p-5 shadow-sm border-t-4"
    :class="side === 'a' ? 'border-timeline-barA' : 'border-timeline-barB'"
  >
    <h4 class="font-serif text-base font-bold text-ink-700 mb-1">{{ person.name }}</h4>
    <p class="text-ink-300 text-xs mb-2">
      {{ formatYear(person.birthYear) }}–{{ formatYear(person.deathYear) }}
      &middot; {{ person.region }}
    </p>
    <p class="text-ink-500 text-sm leading-relaxed mb-3">{{ person.description }}</p>

    <ul v-if="person.interestingFacts?.length" class="space-y-1">
      <li
        v-for="(fact, i) in person.interestingFacts"
        :key="i"
        class="text-ink-500 text-xs leading-relaxed pl-3 relative before:content-['•'] before:absolute before:left-0 before:text-ink-300"
      >
        {{ fact }}
      </li>
    </ul>

    <a
      v-if="person.wikipedia"
      :href="person.wikipedia"
      target="_blank"
      rel="noopener"
      class="text-accent-teal text-xs font-medium mt-3 inline-block hover:underline"
    >
      Wikipedia &rarr;
    </a>
  </div>
</template>

<script setup>
defineProps({
  person: { type: Object, required: true },
  side: { type: String, default: 'a' },
})

function formatYear(year) {
  if (year == null) return 'present'
  if (year < 0) return `${Math.abs(year)} BCE`
  return `${year}`
}
</script>
