<script setup lang="ts">
import { computed } from 'vue'
import { useFloatingPanelContext, usePresence } from '@destyler-kit/vue'

const api = useFloatingPanelContext()
const presence = usePresence(computed(() => ({ present: api.value.open })))
</script>

<template>
  <div v-bind="{ ...api.getContentProps(), ...presence.presenceProps }" :inert="!api.open">
    <slot />
  </div>
</template>
