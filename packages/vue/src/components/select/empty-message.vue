<script setup lang="ts">
import { usePresenceContext } from "@destyler-kit/vue"

defineProps<{ id: string }>()
const presence = usePresenceContext()
</script>

<template>
  <!-- Keep a stable accessible description, outside the option list. -->
  <p :id="id" :hidden="presence.presenceProps.hidden" aria-hidden="true">
    <slot />
  </p>
</template>
