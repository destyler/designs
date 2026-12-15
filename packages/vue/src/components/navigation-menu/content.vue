<script setup lang="ts">
import { computed } from 'vue'
import { useNavigationMenuContext, usePresence } from '@destyler-kit/vue'

const props = defineProps<{ value: string }>()
const api = useNavigationMenuContext()
const open = computed(() => api.value.value === props.value)
const presence = usePresence(computed(() => ({ present: open.value })))
</script>

<template>
  <div v-bind="{ ...api.getContentProps({ value: props.value }), ...presence.presenceProps }" :inert="!open">
    <slot />
  </div>
</template>
