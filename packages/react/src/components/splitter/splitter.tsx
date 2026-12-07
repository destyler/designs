import { useEffect, useRef } from "react"
import {
  resolveSlotClass,
  resolveRecipeApi,
} from "../../styled-system/recipe-contract"
import { resolveRootApi, attachRootRef } from "../../hooks/dom-ref"
import { Splitter as Primitive } from "@destyler-kit/react"
import type { ReactNode } from "react"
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
  first?: ReactNode
  second?: ReactNode
}

export function Splitter(props: Props) {
  const layout = resolveSplitter(props)

  const wrapper = useRef<HTMLDivElement>(null)
  const readyRoot = resolveRootApi(props.rootProps, "rd-component rd-splitter")
  useEffect(
    () => attachRootRef(props.rootRef, wrapper.current),
    [props.rootRef],
  )
  return (
    <div
      ref={wrapper}
      className={readyRoot.className}
      {...readyRoot.attributes}
      {...resolveRecipeApi("splitter", { orientation: layout.orientation })}
      onPointerOverCapture={(event) => preventSplitterHover(event)}
      onPointerDownCapture={markSplitterPointerFocus}
      onKeyDownCapture={clearSplitterPointerFocus}
      onBlurCapture={clearSplitterPointerFocus}
      data-orientation={layout.orientation}
    >
      <Primitive.Root
        className={resolveSlotClass(props.slotProps, "root")}
        defaultSize={layout.defaultSize}
        orientation={layout.orientation}
        onSizeChange={({ size }) => {
          const first = splitterFirstSize(size)
          if (first !== undefined) props.onSizeChange?.(first)
        }}
      >
        <Primitive.Panel
          className={resolveSlotClass(props.slotProps, "panel")}
          id={splitterPanels.first}
        >
          {props.first}
        </Primitive.Panel>
        <Primitive.ResizeTrigger
          className={resolveSlotClass(props.slotProps, "resizeTrigger")}
          id={splitterPanels.handle}
          step={layout.step}
          disabled={layout.disabled}
          type="button"
          tabIndex={layout.disabled ? -1 : 0}
          aria-disabled={layout.disabled || undefined}
          aria-label={layout.label}
        />
        <Primitive.Panel
          className={resolveSlotClass(props.slotProps, "panel")}
          id={splitterPanels.second}
        >
          {props.second}
        </Primitive.Panel>
      </Primitive.Root>
    </div>
  )
}
