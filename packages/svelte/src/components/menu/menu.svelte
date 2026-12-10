<script lang="ts">
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
  import { onDestroy } from 'svelte'
  import { Menu as Primitive } from '@destyler-kit/svelte/menu'
  import { allowMenuTab, createMenuHoverIntent, emitMenuSelection, matchMenuClick, menuPosition, prepareMenu, preserveMenuOutsideFocus } from './model.js'
import type { MenuProps } from './types.js'

  let { trigger, items, onSelect, onOpenChange, slotProps, size, triggerMode }: MenuProps = $props()
  const id = $props.id()
  const intent = createMenuHoverIntent()
  $effect(() => intent.mode(triggerMode))
  onDestroy(intent.dispose)
  const entries = $derived(prepareMenu(trigger, items, id))
</script>

<Primitive.Root positioning={menuPosition} closeOnSelect loopFocus
  onSelect={event => emitMenuSelection(entries, event.value, onSelect)}
  onOpenChange={event => { intent.changed(event.open); onOpenChange?.(event.open) }} onFocusOutside={event => { if (!intent.outside(event)) preserveMenuOutsideFocus(event) }}>
  <Primitive.Context>
    {#snippet render(api)}
      <!-- svelte-ignore a11y_no_static_element_interactions (captures bubbled primitive menu events) -->
      <div class={resolveSlotClass(slotProps, 'root', 'rd-component rd-menu')} {...resolveRecipeApi("menu", { size })} onpointerenter={event => intent.enter(event, api())} onpointerleave={event => intent.leave(event, api())}
        onpointerdowncapture={intent.pointerDown} onfocusin={intent.focus}
        onclickcapture={event => { intent.click(event); matchMenuClick(event, api()) }} onkeydowncapture={event => { intent.keyboard(); allowMenuTab(event) }}>
        <Primitive.Trigger class={resolveSlotClass(slotProps, 'trigger')} disabled={entries.every(item => item.disabled)}>
          {trigger}<span aria-hidden="true">⌄</span>
        </Primitive.Trigger>
        <Primitive.Positioner class={resolveSlotClass(slotProps, 'positioner')}>
          <Primitive.Content class={resolveSlotClass(slotProps, 'content')}>
            {#each entries as item (item.id)}
              <Primitive.Item class={resolveSlotClass(slotProps, 'item')} value={item.id} valueText={item.label} disabled={item.disabled}>{item.label}</Primitive.Item>
            {/each}
          </Primitive.Content>
        </Primitive.Positioner>
      </div>
    {/snippet}
  </Primitive.Context>
</Primitive.Root>
