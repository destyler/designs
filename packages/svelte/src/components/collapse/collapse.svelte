<script lang="ts">
  import { untrack } from 'svelte'
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref.js'
  import type { Snippet } from 'svelte'
  import { Collapse as Primitive } from '@destyler-kit/svelte/collapse'
  import { collapseItems, collapseValue } from './model.js'
  import type { CollapseItem, CollapseProps } from './types.js'

  let { items, value, defaultValue, multiple, collapsible, disabled, orientation = 'vertical',
    headingLevel = 3, onValueChange, panel, slotProps, rootProps, rootRef, size }: CollapseProps & { panel?: Snippet<[CollapseItem]> } = $props()
  const known = $derived(collapseItems(items))
  let element: HTMLDivElement
  const readyRoot=$derived(resolveRootApi(rootProps))
  $effect(()=>{const callback=rootRef,node=element;return untrack(()=>attachRootRef(callback,node))})
</script>

<div bind:this={element} class={readyRoot.className} {...readyRoot.attributes} {...resolveRecipeApi("collapse", { size })}>
  <Primitive.Root class={resolveSlotClass(slotProps, 'root')} value={collapseValue(known, multiple, value)}
    defaultValue={value === undefined ? collapseValue(known, multiple, defaultValue) : undefined}
    {multiple} {collapsible} {disabled} {orientation} onValueChange={event => onValueChange?.([...event.value])}>
    {#each items as item (item.value)}
      <Primitive.Item class={resolveSlotClass(slotProps, 'item')} value={item.value} disabled={Boolean(disabled || item.disabled)}>
        <div class={resolveSlotClass(slotProps, 'heading', 'rd-collapse-heading')} role="heading" aria-level={headingLevel}>
          <Primitive.ItemTrigger class={resolveSlotClass(slotProps, 'itemTrigger')}>
            <span>{item.label}</span>
            <Primitive.ItemIndicator class={resolveSlotClass(slotProps, 'itemIndicator')}>⌄</Primitive.ItemIndicator>
          </Primitive.ItemTrigger>
        </div>
        <Primitive.ItemContent class={resolveSlotClass(slotProps, 'itemContent')}>{#if panel}{@render panel(item)}{:else}{item.content}{/if}</Primitive.ItemContent>
      </Primitive.Item>
    {/each}
  </Primitive.Root>
</div>
