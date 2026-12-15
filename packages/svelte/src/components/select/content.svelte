<script lang="ts">
  import { usePresenceContext } from '@destyler-kit/svelte/presence'
  import { useSelectContext } from '@destyler-kit/svelte/select'
  import { untrack, type Snippet } from 'svelte'

  let { class: className, children, describedBy }: { class?: string; children?: Snippet; describedBy?: string } = $props()
  const presence = usePresenceContext()
  const select = useSelectContext()
  let element: HTMLDivElement | null = $state(null)

  // Kit's Select.Content does not register its DOM node with Presence.
  // Use the same native props and presence state, registering the actual element.
  $effect(() => { if (element) untrack(() => presence().setNode(element)) })
</script>

{#if !presence().unmounted}
  <div {...select().getContentProps()} {...presence().getPresenceProps()}
    bind:this={element} class={className} aria-describedby={describedBy} inert={!select().open}>
    {@render children?.()}
  </div>
{/if}
