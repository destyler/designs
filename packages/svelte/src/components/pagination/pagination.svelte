<script lang="ts">
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
  import { Pagination as UI } from '@destyler-kit/svelte'
  import { paginationState } from './model.js'
import type { PaginationProps } from './types.js'

  const props: PaginationProps = $props()
  let local = $state(initialPage())
  function initialPage() { return props.defaultPage ?? 1 }
  const view = $derived(paginationState(props, local))
  $effect(() => {
    if (props.page === undefined && local !== view.page) local = view.page
  })
  function change({ page }: { page: number }) {
    if (page === view.page) return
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
  <UI.PrevTrigger class={resolveSlotClass(props.slotProps, 'prevTrigger')}>{view.translations.prevTriggerLabel}</UI.PrevTrigger>
  <UI.Context>
    {#snippet render(api)}
      {#each api().pages as entry, index (entry.type === 'page' ? entry.value : `gap-${index}`)}
        {#if entry.type === 'page'}
          <UI.Item class={resolveSlotClass(props.slotProps, 'item')} {...entry}>{entry.value}</UI.Item>
        {:else}
          <UI.Ellipsis class={resolveSlotClass(props.slotProps, 'ellipsis')} {index} aria-hidden="true">…</UI.Ellipsis>
        {/if}
      {/each}
    {/snippet}
  </UI.Context>
  <UI.NextTrigger class={resolveSlotClass(props.slotProps, 'nextTrigger')}>{view.translations.nextTriggerLabel}</UI.NextTrigger>
</UI.Root>
