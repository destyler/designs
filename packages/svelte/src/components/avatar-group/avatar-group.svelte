<script lang="ts">
  import { resolveRecipeApi, resolveSlotClass } from '../../styled-system/recipe-contract.js'
  import Avatar from '../avatar/avatar.svelte'
  import { resolveAvatarGroup } from './model.js'
  import type { AvatarGroupProps } from './types.js'

  let { label, items, max, size, slotProps }: AvatarGroupProps = $props()
  const resolved = $derived(resolveAvatarGroup({ label, items, max }))
</script>

<div {...resolveRecipeApi("avatar-group", { size })} class={resolveSlotClass(slotProps, 'root', 'rd-component rd-avatar-group')} role="group" aria-label={resolved.label}>
  {#each resolved.visible as item (item.id)}
    <Avatar alt={item.alt} src={item.src} fallback={item.fallback} dot={item.dot} {size} slotProps={{ root: { className: 'rd-avatar-group-item' } }} />
  {/each}
  {#if resolved.remaining}<span class={resolveSlotClass(slotProps, 'count', 'rd-avatar-group-count')} role="img" aria-label={`${resolved.remaining} more ${resolved.remaining === 1 ? "person" : "people"}`}>+{resolved.remaining}</span>{/if}
</div>
