<script lang="ts">
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
  import { Pagination as UI } from '@destyler-kit/svelte'
  import { onDestroy } from 'svelte'
  import { createJumpFocus, jumpLabel, paginationState } from './model.js'
import type { PaginationProps } from './types.js'

  const props: PaginationProps = $props()
  let local = $state(initialPage())
  function initialPage() { return props.defaultPage ?? 1 }
  const view = $derived(paginationState(props, local))
  const jumpFocus = createJumpFocus()
  onDestroy(jumpFocus.cancel)
  $effect(() => jumpFocus.commit(view.page, view.disabled))
  $effect(() => {
    if (props.page === undefined && local !== view.page) local = view.page
  })
  function change({ page }: { page: number }, button?: HTMLButtonElement) {
    if (view.disabled || page === view.page) return
    if (button) jumpFocus.request(button, view.page, page)
    else jumpFocus.cancel()
    if (props.page === undefined) local = page
    props.onPageChange?.(page)
  }
</script>

<UI.Root
  class={resolveSlotClass(props.slotProps, 'root', 'rd-component rd-pagination')} {...resolveRecipeApi("pagination", props)}
  count={view.count}
  pageSize={view.pageSize}
  page={view.page}
  translations={view.translations}
  onPageChange={change}
>
  <UI.PrevTrigger disabled={view.prevDisabled} class={resolveSlotClass(props.slotProps, 'prevTrigger')}>{view.translations.prevTriggerLabel}</UI.PrevTrigger>
  <UI.Context>
    {#snippet render(api)}
      {#each (view.entries ?? api().pages) as entry, index (entry.type === 'page' ? entry.value : entry.type === 'jump' ? entry.direction : `gap-${index}`)}
        {#if entry.type === 'page'}
          <UI.Item disabled={view.disabled} class={resolveSlotClass(props.slotProps, 'item')} {...entry}>{entry.value}</UI.Item>
        {:else if entry.type === 'jump'}
          <button type="button" data-scope="pagination" data-part="ellipsis" data-rd-jump={entry.direction}
            class={resolveSlotClass(props.slotProps, 'ellipsis')} disabled={view.disabled}
            aria-label={jumpLabel(entry.direction, entry.value, view.page)}
            onclick={event => change({ page: entry.value }, event.currentTarget)}>…</button>
        {:else}
          <UI.Ellipsis class={resolveSlotClass(props.slotProps, 'ellipsis')} {index} aria-hidden="true">…</UI.Ellipsis>
        {/if}
      {/each}
    {/snippet}
  </UI.Context>
  <UI.NextTrigger disabled={view.nextDisabled} class={resolveSlotClass(props.slotProps, 'nextTrigger')}>{view.translations.nextTriggerLabel}</UI.NextTrigger>
</UI.Root>
