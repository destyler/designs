import { validateAccessibleText } from "../../../../shared/accessible-text"
import type { DialogProps } from "../../../../shared/types"
import { createSignal, createUniqueId, createMemo } from "solid-js"
import type { JSX } from "solid-js"
import { Dialog as Primitive } from "@destyler-kit/solid"
import { createSlotRecipe } from "../../styled-system/create-slot-recipe"
import { createNativeControlRef } from "../../hooks/create-component-refs"

export function Dialog(props: DialogProps & { children?: JSX.Element }) {
  const closeLabel = createMemo(() =>
    validateAccessibleText(props.closeLabel ?? "Close", "Dialog", "closeLabel"),
  )
  const trigger = createMemo(() =>
    validateAccessibleText(props.trigger, "Dialog", "trigger"),
  )
  const title = createMemo(() =>
    validateAccessibleText(props.title, "Dialog", "title"),
  )
  const [local, setLocal] = createSignal(props.defaultOpen ?? false)
  const descriptionId = createUniqueId()
  const { element, ref, rootProps, slotClass } = createSlotRecipe(
    "dialog",
    props,
  )
  createNativeControlRef("dialog", () => props.triggerRef, element)
  return (
    <div ref={ref} {...rootProps()}>
      <Primitive.Root
        open={props.open ?? local()}
        onOpenChange={(d) => {
          setLocal(d.open)
          props.onOpenChange?.(d.open)
        }}
      >
        <Primitive.Trigger class={slotClass("trigger", "rd-button")}>
          {trigger()}
        </Primitive.Trigger>
        <Primitive.Backdrop class={slotClass("backdrop")} />
        <Primitive.Positioner class={slotClass("positioner")}>
          <Primitive.Content
            class={slotClass("content")}
            aria-describedby={props.description ? descriptionId : undefined}
          >
            <Primitive.Title class={slotClass("title")}>
              {title()}
            </Primitive.Title>
            {props.description && (
              <Primitive.Description
                class={slotClass("description")}
                id={descriptionId}
              >
                {props.description}
              </Primitive.Description>
            )}
            <div class={slotClass("body", "rd-dialog-body")}>
              {props.children}
            </div>
            <Primitive.CloseTrigger
              class={slotClass("closeTrigger", "rd-button")}
            >
              {closeLabel()}
            </Primitive.CloseTrigger>
          </Primitive.Content>
        </Primitive.Positioner>
      </Primitive.Root>
    </div>
  )
}
