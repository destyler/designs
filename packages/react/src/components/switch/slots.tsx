"use client"

import { Switch as Primitive } from "@destyler-kit/react"
import { createSlotRecipeContext } from "../../styled-system"
import type { SlotRecipeProps } from "../../styled-system"

const {
  RecipeProvider: SwitchRecipeProvider,
  PropsProvider: SwitchPropsProvider,
  useRecipeProps: useSwitchRecipeProps,
  withRootProvider,
  useStyles: useSwitchStyles,
  withProvider,
  withContext,
} = /* @__PURE__ */ createSlotRecipeContext({ key: "switch" })
export {
  SwitchRecipeProvider,
  SwitchPropsProvider,
  useSwitchRecipeProps,
  useSwitchStyles,
}
export type SwitchRootProps = Omit<
  Primitive.RootProps,
  keyof SlotRecipeProps<"switch">
> &
  SlotRecipeProps<"switch">
export const SwitchRoot = withProvider(Primitive.Root, "root")
export type SwitchRootProviderProps = Omit<
  Primitive.RootProviderProps,
  keyof SlotRecipeProps<"switch">
> &
  SlotRecipeProps<"switch">
export const SwitchRootProvider = withRootProvider(
  Primitive.RootProvider,
  "root",
)
export const SwitchRootSlot = withContext(Primitive.Root, "root")
export type SwitchControlProps = Primitive.ControlProps
export const SwitchControl = withContext(Primitive.Control, "control")
export type SwitchThumbProps = Primitive.ThumbProps
export const SwitchThumb = withContext(Primitive.Thumb, "thumb")
export type SwitchLabelProps = Primitive.LabelProps
export const SwitchLabel = withContext(Primitive.Label, "label")
export const SwitchHiddenInput: typeof Primitive.HiddenInput =
  Primitive.HiddenInput
export const SwitchContext: typeof Primitive.Context = Primitive.Context
export const SwitchDescription = withContext(
  "p",
  "description",
  "rd-description",
)
export const SwitchError = withContext("p", "error", "rd-error")
