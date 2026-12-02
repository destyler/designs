<script lang="ts">
  import { untrack } from 'svelte'
  import { resolveSlotClass, resolveRootApi, attachRootRef } from '../component-api'
  import { Toggle as Primitive } from '@destyler-kit/svelte/toggle'
  import { validateAccessibleText } from '../accessible-text'
  import type { ToggleProps } from '../Toggle'

  let { label, pressed, defaultPressed, disabled, onPressedChange, slotProps, rootProps, rootRef }: ToggleProps = $props()
  let element:HTMLDivElement
  const readyRoot=$derived(resolveRootApi(rootProps))
  $effect(()=>{const callback=rootRef,node=element;return untrack(()=>attachRootRef(callback,node))})
</script>

<div bind:this={element} class={readyRoot.className} {...readyRoot.attributes}>
  <Primitive.Root class={resolveSlotClass(slotProps,'root')} {pressed} {defaultPressed} {disabled} {onPressedChange}>
    {validateAccessibleText(label, 'Toggle', 'label')}
  </Primitive.Root>
</div>
