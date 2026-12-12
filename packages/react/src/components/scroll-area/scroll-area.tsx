import {
  resolveSlotClass,
  resolveRecipeApi,
} from "../../styled-system/recipe-contract"
import type { ReactNode } from "react"
import { ScrollArea as Primitive } from "@destyler-kit/react"
import { scrollAreaOptions } from "./model"
import type { ScrollAreaProps } from "./types"

export function ScrollArea(props: ScrollAreaProps & { children?: ReactNode }) {
  const { label, orientation, style } = scrollAreaOptions(props)
  return (
    <Primitive.Root
      type="always"
      {...resolveRecipeApi("scroll-area", {})}
      className={resolveSlotClass(
        props.slotProps,
        "root",
        "rd-component rd-scroll-area",
      )}
    >
      <Primitive.Viewport
        className={resolveSlotClass(props.slotProps, "viewport")}
        role="region"
        aria-label={label}
        style={style}
        data-rd-orientation={orientation}
      >
        <Primitive.Content
          className={resolveSlotClass(props.slotProps, "content")}
        >
          {props.children}
        </Primitive.Content>
      </Primitive.Viewport>
      {orientation !== "horizontal" && (
        <Primitive.Scrollbar
          orientation="vertical"
          className={resolveSlotClass(props.slotProps, "scrollbar")}
        >
          <Primitive.Thumb
            orientation="vertical"
            className={resolveSlotClass(props.slotProps, "thumb")}
          />
        </Primitive.Scrollbar>
      )}
      {orientation !== "vertical" && (
        <Primitive.Scrollbar
          orientation="horizontal"
          className={resolveSlotClass(props.slotProps, "scrollbar")}
        >
          <Primitive.Thumb
            orientation="horizontal"
            className={resolveSlotClass(props.slotProps, "thumb")}
          />
        </Primitive.Scrollbar>
      )}
      {orientation === "both" && (
        <Primitive.Corner
          className={resolveSlotClass(props.slotProps, "corner")}
        />
      )}
    </Primitive.Root>
  )
}
