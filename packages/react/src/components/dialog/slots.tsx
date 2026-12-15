"use client"

import {
  Dialog as Primitive,
  useDialogContext,
  usePresenceContext,
} from "@destyler-kit/react"
import { forwardRef } from "react"
import { createSlotRecipeContext } from "../../styled-system"
import type { SlotRecipeProps } from "../../styled-system"

const {
  RecipeProvider: DialogRecipeProvider,
  PropsProvider: DialogPropsProvider,
  useRecipeProps: useDialogRecipeProps,
  withRootProvider,
  useStyles: useDialogStyles,
  withProvider,
  withContext,
} = /* @__PURE__ */ createSlotRecipeContext({ key: "dialog" })
export {
  DialogRecipeProvider,
  DialogPropsProvider,
  useDialogRecipeProps,
  useDialogStyles,
}
export type DialogRootProps = Omit<
  Primitive.RootProps,
  keyof SlotRecipeProps<"dialog">
> &
  SlotRecipeProps<"dialog">
export const DialogRoot = withProvider(Primitive.Root)
export type DialogRootProviderProps = Omit<
  Primitive.RootProviderProps,
  keyof SlotRecipeProps<"dialog">
> &
  SlotRecipeProps<"dialog">
export const DialogRootProvider = withRootProvider(Primitive.RootProvider)
export const DialogRootSlot: typeof Primitive.Root = Primitive.Root
export type DialogTriggerProps = Primitive.TriggerProps
export const DialogTrigger = withContext(
  Primitive.Trigger,
  "trigger",
  "rd-button",
)
export type DialogBackdropProps = Primitive.BackdropProps
// Kit's React dialog forwards machine hidden immediately rather than presence hidden.
// Keep the visual exit mounted only while Kit's presence machine is active.
const PresenceBackdrop = forwardRef<HTMLDivElement, DialogBackdropProps>(
  (props, ref) => {
    const presence = usePresenceContext()
    const dialog = useDialogContext()
    return (
      <Primitive.Backdrop
        {...props}
        ref={ref}
        hidden={props.hidden ?? !presence.present}
        inert={!dialog.open || props.inert}
      />
    )
  },
)
export const DialogBackdrop = withContext(PresenceBackdrop, "backdrop")
export type DialogPositionerProps = Primitive.PositionerProps
export const DialogPositioner = withContext(Primitive.Positioner, "positioner")
export type DialogContentProps = Primitive.ContentProps
const PresenceContent = forwardRef<HTMLDivElement, DialogContentProps>(
  (props, ref) => {
    const presence = usePresenceContext()
    const dialog = useDialogContext()
    return (
      <Primitive.Content
        {...props}
        ref={ref}
        hidden={props.hidden ?? !presence.present}
        inert={!dialog.open || props.inert}
        aria-hidden={dialog.open ? props["aria-hidden"] : true}
      />
    )
  },
)
export const DialogContent = withContext(PresenceContent, "content")
export type DialogTitleProps = Primitive.TitleProps
export const DialogTitle = withContext(Primitive.Title, "title")
export type DialogDescriptionProps = Primitive.DescriptionProps
export const DialogDescription = withContext(
  Primitive.Description,
  "description",
)
export type DialogCloseTriggerProps = Primitive.CloseTriggerProps
export const DialogCloseTrigger = withContext(
  Primitive.CloseTrigger,
  "closeTrigger",
  "rd-button",
)
export const DialogContext: typeof Primitive.Context = Primitive.Context

export const DialogBody = withContext("div", "body", "rd-dialog-body")
