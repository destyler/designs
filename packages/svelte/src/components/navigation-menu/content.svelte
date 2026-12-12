<script lang="ts">
  import { useNavigationMenuContext } from '@destyler-kit/svelte/navigation-menu'
  import { usePresence } from '@destyler-kit/svelte/presence'
  import { untrack, type Snippet } from 'svelte'
  let { value, class: className, children }: { value: string; class?: string; children?: Snippet } = $props()
  const api = useNavigationMenuContext()
  const open = $derived(api().value === value)
  const presence = usePresence(() => ({ present: open }))
  let content: HTMLDivElement
  $effect(() => { if (content) untrack(() => presence().setNode(content)) })
</script>
<div {...api().getContentProps({ value })} {...presence().getPresenceProps()} bind:this={content} class={className} inert={!open}>
  {@render children?.()}
</div>
