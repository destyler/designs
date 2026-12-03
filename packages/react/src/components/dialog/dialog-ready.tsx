"use client"

import { validateAccessibleText } from "../../../../shared/accessible-text"
import type { DialogProps } from "../../../../shared/types"
import { useState, useId } from "react"
import type { ReactNode } from "react"
import * as Parts from "./namespace"
import {
  DialogRecipeProvider,
  DialogRootSlot,
  useDialogRecipeProps,
} from "./dialog"
import { useSlotRecipe } from "../../styled-system/use-slot-recipe"
import { useNativeControlRef } from "../../hooks/use-component-refs"

export function DialogReady(props: DialogProps & { children?: ReactNode }) {
  validateAccessibleText(props.trigger, "Dialog", "trigger")
  validateAccessibleText(props.title, "Dialog", "title")
  validateAccessibleText(props.closeLabel ?? "Close", "Dialog", "closeLabel")
  const [local, setLocal] = useState(props.defaultOpen ?? false)
  const descriptionId = useId()
  const recipeProps = useDialogRecipeProps(props)
  const { element: container, rootProps } = useSlotRecipe("dialog", recipeProps)
  useNativeControlRef("dialog", props.triggerRef, container)
  return (
    <DialogRecipeProvider options={recipeProps}>
      <div ref={container} {...rootProps}>
        <DialogRootSlot
          open={props.open ?? local}
          onOpenChange={(d) => {
            setLocal(d.open)
            props.onOpenChange?.(d.open)
          }}
        >
          <Parts.Trigger>{props.trigger}</Parts.Trigger>
          <Parts.Backdrop />
          <Parts.Positioner>
            <Parts.Content
              aria-describedby={props.description ? descriptionId : undefined}
            >
              <Parts.Title>{props.title}</Parts.Title>
              {props.description && (
                <Parts.Description id={descriptionId}>
                  {props.description}
                </Parts.Description>
              )}
              <Parts.Body>{props.children}</Parts.Body>
              <Parts.CloseTrigger>
                {props.closeLabel ?? "Close"}
              </Parts.CloseTrigger>
            </Parts.Content>
          </Parts.Positioner>
        </DialogRootSlot>
      </div>
    </DialogRecipeProvider>
  )
}
