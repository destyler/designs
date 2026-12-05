<script lang="ts">
  import { untrack } from 'svelte'
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref.js'
  import { Splitter as Primitive } from '@destyler-kit/svelte/splitter';
  import type { Snippet } from 'svelte';
  import { markSplitterPointerFocus, clearSplitterPointerFocus, preventSplitterHover, resolveSplitter, splitterFirstSize, splitterPanels } from './model.js'
import type { SplitterProps } from './types.js';

  let { first, second, onSizeChange, ...props }: SplitterProps & {
    first?: Snippet;
    second?: Snippet;
    } = $props();
  const layout = $derived(resolveSplitter(props));
  let element: HTMLDivElement
  const readyRoot=$derived(resolveRootApi(props.rootProps,'rd-component rd-splitter'))
  $effect(()=>{const callback=props.rootRef,node=element;return untrack(()=>attachRootRef(callback,node))})
</script>

<div bind:this={element} class={readyRoot.className} {...readyRoot.attributes} {...resolveRecipeApi("splitter", { orientation: layout.orientation })} onpointerovercapture={preventSplitterHover} onpointerdowncapture={markSplitterPointerFocus} onkeydowncapture={clearSplitterPointerFocus} onblurcapture={clearSplitterPointerFocus} data-orientation={layout.orientation}>
  <Primitive.Root class={resolveSlotClass(props.slotProps, 'root')} defaultSize={layout.defaultSize} orientation={layout.orientation} onSizeChange={({ size }) => {
    const firstSize = splitterFirstSize(size);
    if (firstSize !== undefined) onSizeChange?.(firstSize);
  }}>
    <Primitive.Panel class={resolveSlotClass(props.slotProps, 'panel')} id={splitterPanels.first}>{@render first?.()}</Primitive.Panel>
    <Primitive.ResizeTrigger class={resolveSlotClass(props.slotProps, 'resizeTrigger')} id={splitterPanels.handle} step={layout.step} disabled={layout.disabled}
      type="button" tabindex={layout.disabled ? -1 : 0} aria-disabled={layout.disabled || undefined} aria-label={layout.label} />
    <Primitive.Panel class={resolveSlotClass(props.slotProps, 'panel')} id={splitterPanels.second}>{@render second?.()}</Primitive.Panel>
  </Primitive.Root>
</div>
