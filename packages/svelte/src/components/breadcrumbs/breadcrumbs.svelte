<script lang="ts">
  import { untrack } from 'svelte'
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref.js'
  import { Breadcrumbs as Primitive } from '@destyler-kit/svelte/breadcrumbs'
  import { prepareBreadcrumbs } from './model.js'
  import type { BreadcrumbsItem, BreadcrumbsProps } from './types.js'

  let { items, label = 'Breadcrumb', separator = '/', onNavigate, slotProps, rootProps, rootRef, size }:
    BreadcrumbsProps & { onNavigate?: (event: MouseEvent, item: BreadcrumbsItem) => void } = $props()
  const trail = $derived(prepareBreadcrumbs(items))
  let element: HTMLDivElement
  const readyRoot = $derived(resolveRootApi(rootProps))
  $effect(() => { const callback = rootRef, node = element; return untrack(() => attachRootRef(callback, node)) })
</script>

<div bind:this={element} class={readyRoot.className} {...readyRoot.attributes} {...resolveRecipeApi("breadcrumbs", { size })}>
  <Primitive.Root class={resolveSlotClass(slotProps, 'root')} items={trail} aria-label={label}>
    <Primitive.List class={resolveSlotClass(slotProps, 'list')}>
      {#each trail as item, index (item.id)}
        <Primitive.Item class={resolveSlotClass(slotProps, 'item')} {item} aria-label={undefined}>
          {#if index > 0}<Primitive.Separator class={resolveSlotClass(slotProps, 'separator')}>{separator}</Primitive.Separator>{/if}
          <Primitive.Link class={resolveSlotClass(slotProps, 'link')} {item} onclick={event => { if (item.href) onNavigate?.(event, item.source) }}>
            {item.label}
          </Primitive.Link>
        </Primitive.Item>
      {/each}
    </Primitive.List>
  </Primitive.Root>
</div>
