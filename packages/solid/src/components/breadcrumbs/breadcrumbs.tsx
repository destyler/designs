import {
  resolveSlotClass,
  resolveRecipeApi,
} from "../../styled-system/recipe-contract"
import { resolveRootApi, attachRootRef } from "../../hooks/dom-ref"
import {
  createEffect,
  onCleanup,
  untrack,
  createMemo,
  For,
  Show,
} from "solid-js"
import { Breadcrumbs as Primitive } from "@destyler-kit/solid/breadcrumbs"
import { prepareBreadcrumbs } from "./model"
import type { BreadcrumbsItem, BreadcrumbsProps } from "./types"

export type { BreadcrumbsItem, BreadcrumbsProps } from "./types"

export function Breadcrumbs(
  props: BreadcrumbsProps & {
    onNavigate?: (event: MouseEvent, item: BreadcrumbsItem) => void
  },
) {
  const trail = createMemo(() => prepareBreadcrumbs(props.items))
  let wrapper: HTMLDivElement | undefined
  const readyRoot = createMemo(() => resolveRootApi(props.rootProps))
  createEffect(() => {
    const callback = props.rootRef
    const cleanup = untrack(() => attachRootRef(callback, wrapper))
    if (cleanup) onCleanup(cleanup)
  })
  return (
    <div
      ref={wrapper}
      class={readyRoot().className}
      {...readyRoot().attributes}
      {...resolveRecipeApi("breadcrumbs", props)}
    >
      <Primitive.Root
        class={resolveSlotClass(props.slotProps, "root")}
        items={trail()}
        aria-label={props.label ?? "Breadcrumb"}
      >
        <Primitive.List class={resolveSlotClass(props.slotProps, "list")}>
          <For each={trail()}>
            {(item, index) => (
              <Primitive.Item
                class={resolveSlotClass(props.slotProps, "item")}
                item={item}
                aria-label={undefined}
              >
                <Show when={index() > 0}>
                  <Primitive.Separator
                    class={resolveSlotClass(props.slotProps, "separator")}
                  >
                    {props.separator ?? "/"}
                  </Primitive.Separator>
                </Show>
                <Primitive.Link
                  class={resolveSlotClass(props.slotProps, "link")}
                  item={item}
                  onClick={(event: MouseEvent) => {
                    if (item.href) props.onNavigate?.(event, item.source)
                  }}
                >
                  {item.label}
                </Primitive.Link>
              </Primitive.Item>
            )}
          </For>
        </Primitive.List>
      </Primitive.Root>
    </div>
  )
}
