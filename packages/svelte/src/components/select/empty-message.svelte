<script lang="ts">
  import { usePresenceContext } from '@destyler-kit/svelte/presence'
  import type { Snippet } from 'svelte'
  let { id, class: className, children }: { id: string; class?: string; children?: Snippet } = $props()
  const presence = usePresenceContext()
</script>

<!-- Keep a stable accessible description, outside the option list. -->
<p {id} class={className} hidden={presence().getPresenceProps().hidden} aria-hidden="true">
  {@render children?.()}
</p>
