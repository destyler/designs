<script lang="ts">
  import { onMount } from 'svelte'
  import { Tooltip as Primitive } from '@destyler-kit/svelte/tooltip'
  import { resolveSlotClass } from '../../styled-system/recipe-contract.js'
  import Avatar from '../avatar/avatar.svelte'
  import { attachAvatarOverflowPolicy, avatarOverflowPositioning } from './model.js'
  import type { AvatarGroupProps, AvatarGroupItem } from './types.js'

  let { hidden, size, slotProps }: Pick<AvatarGroupProps, "size" | "slotProps"> & { hidden: readonly AvatarGroupItem[] } = $props()
  let root: HTMLDivElement
  let open = $state(false)
  const label = $derived(`${hidden.length} more ${hidden.length === 1 ? "person" : "people"}`)
  onMount(() => attachAvatarOverflowPolicy(root, next => { open = next }))
</script>

<div bind:this={root} class="rd-avatar-group-overflow">
  <Primitive.Root {open} interactive closeOnEscape={false} closeOnClick={false} closeOnPointerDown={false} closeOnScroll={false} lazyMount={false} unmountOnExit={false} positioning={avatarOverflowPositioning}>
    <Primitive.Trigger type="button" class={resolveSlotClass(slotProps,'count','rd-avatar-group-count')} aria-label={label}>+{hidden.length}</Primitive.Trigger>
    <Primitive.Positioner class={resolveSlotClass(slotProps,'positioner')}>
      <Primitive.Content class={resolveSlotClass(slotProps,'content')}>
        {#each hidden as item (item.id)}
          <Avatar alt={item.alt} src={item.src} fallback={item.fallback} dot={item.dot} {size} />
        {/each}
      </Primitive.Content>
      <Primitive.Arrow class={resolveSlotClass(slotProps,'arrow')} aria-hidden="true"><Primitive.ArrowTip class={resolveSlotClass(slotProps,'arrowTip')} /></Primitive.Arrow>
    </Primitive.Positioner>
  </Primitive.Root>
</div>
