import {
  resolveSlotClass,
  resolveRecipeApi,
} from "../../styled-system/recipe-contract"
import { createMemo, Show, type JSX } from "solid-js"
import { ScrollArea as Primitive } from "@destyler-kit/solid/scroll-area"
import { scrollAreaOptions } from "./model"
import type { ScrollAreaProps } from "./types"

export function ScrollArea(
  props: ScrollAreaProps & { children?: JSX.Element },
) {
  const options = createMemo(() => scrollAreaOptions(props))
  return (
    <Primitive.Root
      type="always"
      {...resolveRecipeApi("scroll-area", {})}
      class={resolveSlotClass(
        props.slotProps,
        "root",
        "rd-component rd-scroll-area",
      )}
    >
      <Primitive.Viewport
        class={resolveSlotClass(props.slotProps, "viewport")}
        role="region"
        aria-label={options().label}
        data-rd-orientation={options().orientation}
        style={{
          height: options().style.height,
          "max-height": options().style.maxHeight,
          "overflow-x": options().style.overflowX,
          "overflow-y": options().style.overflowY,
          "scrollbar-width": options().style.scrollbarWidth,
        }}
      >
        <Primitive.Content class={resolveSlotClass(props.slotProps, "content")}>
          {props.children}
        </Primitive.Content>
      </Primitive.Viewport>
      <Show when={options().orientation !== "horizontal"}>
        <Primitive.Scrollbar
          orientation="vertical"
          class={resolveSlotClass(props.slotProps, "scrollbar")}
        >
          <Primitive.Thumb
            orientation="vertical"
            class={resolveSlotClass(props.slotProps, "thumb")}
          />
        </Primitive.Scrollbar>
      </Show>
      <Show when={options().orientation !== "vertical"}>
        <Primitive.Scrollbar
          orientation="horizontal"
          class={resolveSlotClass(props.slotProps, "scrollbar")}
        >
          <Primitive.Thumb
            orientation="horizontal"
            class={resolveSlotClass(props.slotProps, "thumb")}
          />
        </Primitive.Scrollbar>
      </Show>
      <Show when={options().orientation === "both"}>
        <Primitive.Corner class={resolveSlotClass(props.slotProps, "corner")} />
      </Show>
    </Primitive.Root>
  )
}
