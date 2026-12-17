import {
  resolveSlotClass,
  resolveRecipeApi,
} from "../../styled-system/recipe-contract"
import { Pagination as UI } from "@destyler-kit/react"
import { useEffect, useState } from "react"
import { createJumpFocus, jumpLabel, paginationState } from "./model"
import type { PaginationProps } from "./types"

export function Pagination(props: PaginationProps) {
  const [local, setLocal] = useState(() => props.defaultPage ?? 1)
  const state = paginationState(props, local)
  const [jumpFocus] = useState(createJumpFocus)
  useEffect(() => jumpFocus.cancel, [jumpFocus])
  useEffect(() => {
    jumpFocus.commit(state.page, state.disabled)
  }, [jumpFocus, state.page, state.disabled, state.entries])
  useEffect(() => {
    if (props.page === undefined && local !== state.page) setLocal(state.page)
  }, [props.page, local, state.page])

  function change({ page }: { page: number }, button?: HTMLButtonElement) {
    if (state.disabled || page === state.page) return
    if (button) jumpFocus.request(button, state.page, page)
    else jumpFocus.cancel()
    if (props.page === undefined) setLocal(page)
    props.onPageChange?.(page)
  }

  return (
    <UI.Root
      className={resolveSlotClass(
        props.slotProps,
        "root",
        "rd-component rd-pagination",
      )}
      {...resolveRecipeApi("pagination", props)}
      count={state.count}
      pageSize={state.pageSize}
      page={state.page}
      translations={state.translations}
      onPageChange={change}
    >
      <UI.PrevTrigger
        className={resolveSlotClass(props.slotProps, "prevTrigger")}
        disabled={state.prevDisabled}
      >
        {state.translations.prevTriggerLabel}
      </UI.PrevTrigger>
      <UI.Context>
        {(api) =>
          (state.entries ?? api.pages).map((entry, index) =>
            entry.type === "page" ? (
              <UI.Item
                className={resolveSlotClass(props.slotProps, "item")}
                key={entry.value}
                disabled={state.disabled}
                {...entry}
              >
                {entry.value}
              </UI.Item>
            ) : entry.type === "jump" ? (
              <button
                type="button"
                key={entry.direction}
                data-scope="pagination"
                data-part="ellipsis"
                data-rd-jump={entry.direction}
                className={resolveSlotClass(props.slotProps, "ellipsis")}
                disabled={state.disabled}
                aria-label={jumpLabel(entry.direction, entry.value, state.page)}
                onClick={(event) => {
                  change({ page: entry.value }, event.currentTarget)
                }}
              >
                …
              </button>
            ) : (
              <UI.Ellipsis
                className={resolveSlotClass(props.slotProps, "ellipsis")}
                key={`gap-${index}`}
                index={index}
                aria-hidden="true"
              >
                …
              </UI.Ellipsis>
            ),
          )
        }
      </UI.Context>
      <UI.NextTrigger
        className={resolveSlotClass(props.slotProps, "nextTrigger")}
        disabled={state.nextDisabled}
      >
        {state.translations.nextTriggerLabel}
      </UI.NextTrigger>
    </UI.Root>
  )
}
