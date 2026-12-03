"use client"

import { validateAccessibleText } from "../../../../shared/accessible-text"
import type { DialogProps } from "../../../../shared/types"
import { useState, useId } from "react"
import type { ReactNode } from "react"
import { Dialog as Primitive } from "@destyler-kit/react"
import { useSlotRecipe } from "../../styled-system/use-slot-recipe"
import { useNativeControlRef } from "../../hooks/use-component-refs"

export function Dialog(props: DialogProps & { children?: ReactNode }) {
  validateAccessibleText(props.trigger, "Dialog", "trigger")
  validateAccessibleText(props.title, "Dialog", "title")
  validateAccessibleText(props.closeLabel ?? "Close", "Dialog", "closeLabel")
  const [local, setLocal] = useState(props.defaultOpen ?? false)
  const descriptionId = useId()
  const {
    element: container,
    rootProps,
    slotClass,
  } = useSlotRecipe("dialog", props)
  useNativeControlRef("dialog", props.triggerRef, container)
  return (
    <div ref={container} {...rootProps}>
      <Primitive.Root
        open={props.open ?? local}
        onOpenChange={(d) => {
          setLocal(d.open)
          props.onOpenChange?.(d.open)
        }}
      >
        <Primitive.Trigger className={slotClass("trigger", "rd-button")}>
          {props.trigger}
        </Primitive.Trigger>
        <Primitive.Backdrop className={slotClass("backdrop")} />
        <Primitive.Positioner className={slotClass("positioner")}>
          <Primitive.Content
            className={slotClass("content")}
            aria-describedby={props.description ? descriptionId : undefined}
          >
            <Primitive.Title className={slotClass("title")}>
              {props.title}
            </Primitive.Title>
            {props.description && (
              <Primitive.Description
                className={slotClass("description")}
                id={descriptionId}
              >
                {props.description}
              </Primitive.Description>
            )}
            <div className={slotClass("body", "rd-dialog-body")}>
              {props.children}
            </div>
            <Primitive.CloseTrigger
              className={slotClass("closeTrigger", "rd-button")}
            >
              {props.closeLabel ?? "Close"}
            </Primitive.CloseTrigger>
          </Primitive.Content>
        </Primitive.Positioner>
      </Primitive.Root>
    </div>
  )
}
