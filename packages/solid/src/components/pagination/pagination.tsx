import {
  resolveSlotClass,
  resolveRecipeApi,
} from "../../styled-system/recipe-contract"
import { Pagination as UI } from "@destyler-kit/solid"
import { For, createEffect, createMemo, createSignal } from "solid-js"
import { jumpLabel, paginationState, preserveJumpFocus } from "./model"
import type { PaginationProps } from "./types"

export function Pagination(props: PaginationProps) {
  const [local, setLocal] = createSignal(props.defaultPage ?? 1)
  const state = createMemo(() => paginationState(props, local()))
  createEffect(() => {
    if (props.page === undefined && local() !== state().page)
      setLocal(state().page)
  })
  function change({ page }: { page: number }) {
    if (state().disabled || page === state().page) return
    if (props.page === undefined) setLocal(page)
    props.onPageChange?.(page)
  }
  const target = (direction: "previous" | "next") => {
    const entry = state().entries?.find(
      (entry) => entry.type === "jump" && entry.direction === direction,
    )
    return entry?.value ?? state().page
  }

  return (
    <UI.Root
      class={resolveSlotClass(
        props.slotProps,
        "root",
        "rd-component rd-pagination",
      )}
      {...resolveRecipeApi("pagination", props)}
      count={state().count}
      pageSize={state().pageSize}
      page={state().page}
      translations={state().translations}
      onPageChange={change}
    >
      <UI.PrevTrigger
        disabled={state().prevDisabled}
        class={resolveSlotClass(props.slotProps, "prevTrigger")}
      >
        {state().translations.prevTriggerLabel}
      </UI.PrevTrigger>
      <UI.Context>
        {(api) => (
          <For
            each={(state().entries ?? api().pages).map((entry, index) =>
              entry.type === "page"
                ? entry.value
                : entry.type === "jump"
                  ? entry.direction
                  : `gap-${index}`,
            )}
          >
            {(entry, index) =>
              typeof entry === "number" ? (
                <UI.Item
                  class={resolveSlotClass(props.slotProps, "item")}
                  type="page"
                  value={entry}
                  disabled={state().disabled}
                >
                  {entry}
                </UI.Item>
              ) : entry === "previous" || entry === "next" ? (
                <button
                  type="button"
                  data-scope="pagination"
                  data-part="ellipsis"
                  data-rd-jump={entry}
                  class={resolveSlotClass(props.slotProps, "ellipsis")}
                  disabled={state().disabled}
                  aria-label={jumpLabel(entry, target(entry), state().page)}
                  onClick={(event) => {
                    preserveJumpFocus(event.currentTarget)
                    change({ page: target(entry) })
                  }}
                >
                  …
                </button>
              ) : (
                <UI.Ellipsis
                  class={resolveSlotClass(props.slotProps, "ellipsis")}
                  index={index()}
                  aria-hidden="true"
                >
                  …
                </UI.Ellipsis>
              )
            }
          </For>
        )}
      </UI.Context>
      <UI.NextTrigger
        disabled={state().nextDisabled}
        class={resolveSlotClass(props.slotProps, "nextTrigger")}
      >
        {state().translations.nextTriggerLabel}
      </UI.NextTrigger>
    </UI.Root>
  )
}
