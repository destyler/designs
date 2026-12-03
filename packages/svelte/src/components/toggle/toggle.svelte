<script lang="ts">
  import { untrack } from 'svelte'
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref.js'
  import { Toggle as Primitive } from '@destyler-kit/svelte/toggle'
  import { validateAccessibleText } from '../../utils/accessible-text.js'
  import type { ToggleProps } from './types.js'

  let { label, pressed, defaultPressed, disabled, onPressedChange, slotProps, rootProps, rootRef, size, variant }: ToggleProps = $props()
  let element:HTMLDivElement
  const readyRoot=$derived(resolveRootApi(rootProps))
  $effect(()=>{const callback=rootRef,node=element;return untrack(()=>attachRootRef(callback,node))})
</script>

<div bind:this={element} class={readyRoot.className} {...readyRoot.attributes} {...resolveRecipeApi("toggle", { size, variant })}>
  <Primitive.Root class={resolveSlotClass(slotProps,'root')} {pressed} {defaultPressed} {disabled} {onPressedChange}>
    {validateAccessibleText(label, 'Toggle', 'label')}
  </Primitive.Root>
</div>
