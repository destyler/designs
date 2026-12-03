import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { Pagination as UI } from '@destyler-kit/solid'
import { For, createEffect, createMemo, createSignal } from 'solid-js'
import { paginationState } from './model'
import type { PaginationProps } from './types'

export function Pagination(props: PaginationProps) {
  const [local, setLocal] = createSignal(props.defaultPage ?? 1)
  const state = createMemo(() => paginationState(props, local()))
  createEffect(() => {
    if (props.page === undefined && local() !== state().page) setLocal(state().page)
  })

  return (
    <UI.Root
      class={resolveSlotClass(props.slotProps, 'root', 'rd-component rd-pagination')} {...resolveRecipeApi("pagination", props)}
      count={state().count}
      pageSize={state().pageSize}
      page={state().page}
      translations={state().translations}
      onPageChange={({ page }) => {
        if (page === state().page) return
        if (props.page === undefined) setLocal(page)
        props.onPageChange?.(page)
      }}
    >
      <UI.PrevTrigger class={resolveSlotClass(props.slotProps, 'prevTrigger')}>{state().translations.prevTriggerLabel}</UI.PrevTrigger>
      <UI.Context>
        {(api) => <For each={api().pages.map((entry, index) =>
          entry.type === 'page' ? entry.value : `gap-${index}`
        )}>{(entry, index) =>
          typeof entry === 'number'
            ? <UI.Item class={resolveSlotClass(props.slotProps, 'item')} type="page" value={entry}>{entry}</UI.Item>
            : <UI.Ellipsis class={resolveSlotClass(props.slotProps, 'ellipsis')} index={index()} aria-hidden="true">…</UI.Ellipsis>
        }</For>}
      </UI.Context>
      <UI.NextTrigger class={resolveSlotClass(props.slotProps, 'nextTrigger')}>{state().translations.nextTriggerLabel}</UI.NextTrigger>
    </UI.Root>
  )
}
