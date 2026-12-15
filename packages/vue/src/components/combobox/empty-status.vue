<script setup lang="ts">
import { usePresenceContext } from "@destyler-kit/vue"

defineProps<{ open: boolean; message: string }>()
const presence = usePresenceContext()
</script>

<template>
  <p
    v-if="presence.present"
    role="status"
    :aria-live="open ? 'polite' : 'off'"
    :aria-hidden="!open"
    :data-state="open ? 'open' : 'closed'"
  >
    {{ message }}
  </p>
</template>
