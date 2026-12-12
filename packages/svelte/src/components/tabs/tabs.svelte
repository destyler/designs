<script lang="ts">
  import { untrack } from 'svelte'
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref.js'
  import type { Snippet } from 'svelte'
  import { Tabs as Primitive } from '@destyler-kit/svelte/tabs'
  import { validateTabs } from './model.js'
  import type { TabsItem, TabsProps } from './types.js'

  let { label, items, value, defaultValue, orientation = 'horizontal', activationMode = 'automatic',
    onValueChange, panel, slotProps, rootProps, rootRef, size }: TabsProps & { panel?: Snippet<[TabsItem]> } = $props()
  const initial = $derived(validateTabs(label, items, value, defaultValue))
  let element: HTMLDivElement
  const readyRoot = $derived(resolveRootApi(rootProps))
  $effect(() => { const callback = rootRef, node = element; return untrack(() => attachRootRef(callback, node)) })
</script>

<div bind:this={element} class={readyRoot.className} {...readyRoot.attributes} {...resolveRecipeApi("tabs", { size })}>
  <Primitive.Root class={resolveSlotClass(slotProps, 'root')} {value} defaultValue={initial} {orientation} {activationMode} loopFocus composite
    onValueChange={event => { if (event.value !== null) onValueChange?.(event.value) }}>
    <Primitive.List class={resolveSlotClass(slotProps, 'list')} aria-label={label}>
      {#each items as item (item.value)}
        <Primitive.Trigger class={resolveSlotClass(slotProps, 'trigger')} value={item.value} disabled={item.disabled}><span data-rd-tab-label="">{item.label}</span></Primitive.Trigger>
      {/each}
      <Primitive.Indicator class={resolveSlotClass(slotProps, 'indicator')} aria-hidden="true" />
    </Primitive.List>
    {#each items as item (item.value)}
      <Primitive.Content class={resolveSlotClass(slotProps, 'content')} value={item.value}>
        {#if panel}{@render panel(item)}{:else}{item.content}{/if}
      </Primitive.Content>
    {/each}
  </Primitive.Root>
</div>
