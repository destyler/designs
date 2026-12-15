<script lang="ts">
  import { usePresenceContext } from '@destyler-kit/svelte/presence'

  let { open, message, class: className }: { open: boolean; message: string; class?: string } = $props()
  const presence = usePresenceContext()
</script>

{#if presence().present}
  <p role="status" aria-live={open ? 'polite' : 'off'} aria-hidden={!open} data-state={open ? 'open' : 'closed'} class={className}>{message}</p>
{/if}
