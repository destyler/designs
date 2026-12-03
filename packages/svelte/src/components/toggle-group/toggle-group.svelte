<script lang="ts">
  import { untrack } from 'svelte'
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref.js'
  import { ToggleGroup as Primitive } from '@destyler-kit/svelte/toggle-group'
  import { toggleGroupModel } from './model.js'
import type { ToggleGroupProps } from './types.js'

  let props: ToggleGroupProps = $props()
  const model = $derived(toggleGroupModel(props))
  let element:HTMLDivElement
  const readyRoot=$derived(resolveRootApi(props.rootProps,'rd-component rd-toggle-group'))
  $effect(()=>{const callback=props.rootRef,node=element;return untrack(()=>attachRootRef(callback,node))})
</script>

<div bind:this={element} class={readyRoot.className} {...readyRoot.attributes} {...resolveRecipeApi('toggle-group', props)}>
  <Primitive.Root class={resolveSlotClass(props.slotProps,'root')} aria-label={model.label} aria-disabled={model.disabled || undefined}
    {...(model.disabled ? { tabindex: -1 } : {})}
    multiple rovingFocus value={model.value} defaultValue={model.defaultValue}
    disabled={model.disabled} orientation={props.orientation} loopFocus={props.loopFocus}
    onValueChange={({ value }) => props.onValueChange?.(value)}>
    {#each props.items as item (item.value)}
      <Primitive.Item class={resolveSlotClass(props.slotProps,'item')} value={item.value} disabled={item.disabled}>{item.label}</Primitive.Item>
    {/each}
  </Primitive.Root>
</div>
