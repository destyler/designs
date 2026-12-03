import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { Pagination as UI } from '@destyler-kit/react'
import { useEffect, useState } from 'react'
import { paginationState } from './model'
import type { PaginationProps } from './types'

export function Pagination(props: PaginationProps) {
  const [local, setLocal] = useState(() => props.defaultPage ?? 1)
  const state = paginationState(props, local)
  useEffect(() => {
    if (props.page === undefined && local !== state.page) setLocal(state.page)
  }, [props.page, local, state.page])

  return (
    <UI.Root
      className={resolveSlotClass(props.slotProps, 'root', 'rd-component rd-pagination')} {...resolveRecipeApi("pagination", props)}
      count={state.count}
      pageSize={state.pageSize}
      page={state.page}
      translations={state.translations}
      onPageChange={({ page }) => {
        if (page === state.page) return
        if (props.page === undefined) setLocal(page)
        props.onPageChange?.(page)
      }}
    >
      <UI.PrevTrigger className={resolveSlotClass(props.slotProps, 'prevTrigger')}>{state.translations.prevTriggerLabel}</UI.PrevTrigger>
      <UI.Context>
        {(api) => api.pages.map((entry, index) =>
          entry.type === 'page'
            ? <UI.Item className={resolveSlotClass(props.slotProps, 'item')} key={entry.value} {...entry}>{entry.value}</UI.Item>
            : <UI.Ellipsis className={resolveSlotClass(props.slotProps, 'ellipsis')} key={`gap-${index}`} index={index} aria-hidden="true">…</UI.Ellipsis>
        )}
      </UI.Context>
      <UI.NextTrigger className={resolveSlotClass(props.slotProps, 'nextTrigger')}>{state.translations.nextTriggerLabel}</UI.NextTrigger>
    </UI.Root>
  )
}
