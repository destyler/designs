import {
  resolveSlotClass,
  resolveRecipeApi,
} from "../../styled-system/recipe-contract"
import { resolveRootApi, attachRootRef } from "../../hooks/dom-ref"
import { Splitter as Primitive } from "@destyler-kit/solid/splitter"
import {
  createMemo,
  type JSX,
  createEffect,
  onCleanup,
  untrack,
} from "solid-js"
import {
  preventSplitterHover,
  markSplitterPointerFocus,
  clearSplitterPointerFocus,
  resolveSplitter,
  splitterFirstSize,
  splitterPanels,
} from "./model"
import type { SplitterProps } from "./types"

type Props = SplitterProps & {
  first?: JSX.Element
  second?: JSX.Element
}

export function Splitter(props: Props) {
  const layout = createMemo(() => resolveSplitter(props))

  let wrapper: HTMLDivElement | undefined
  const readyRoot = createMemo(() =>
    resolveRootApi(props.rootProps, "rd-component rd-splitter"),
  )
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
      {...resolveRecipeApi("splitter", { orientation: layout().orientation })}
      on:pointerover={{ capture: true, handleEvent: preventSplitterHover }}
      on:pointerdown={{ capture: true, handleEvent: markSplitterPointerFocus }}
      on:keydown={{ capture: true, handleEvent: clearSplitterPointerFocus }}
      on:blur={{ capture: true, handleEvent: clearSplitterPointerFocus }}
      data-orientation={layout().orientation}
    >
      <Primitive.Root
        class={resolveSlotClass(props.slotProps, "root")}
        defaultSize={layout().defaultSize}
        orientation={layout().orientation}
        onSizeChange={({ size }) => {
          const first = splitterFirstSize(size)
          if (first !== undefined) props.onSizeChange?.(first)
        }}
      >
        <Primitive.Panel
          class={resolveSlotClass(props.slotProps, "panel")}
          id={splitterPanels.first}
        >
          {props.first}
        </Primitive.Panel>
        <Primitive.ResizeTrigger
          class={resolveSlotClass(props.slotProps, "resizeTrigger")}
          id={splitterPanels.handle}
          step={layout().step}
          disabled={layout().disabled}
          type="button"
          tabindex={layout().disabled ? -1 : 0}
          aria-disabled={layout().disabled || undefined}
          aria-label={layout().label}
        />
        <Primitive.Panel
          class={resolveSlotClass(props.slotProps, "panel")}
          id={splitterPanels.second}
        >
          {props.second}
        </Primitive.Panel>
      </Primitive.Root>
    </div>
  )
}
