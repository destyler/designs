"use client"

import { Checkbox as Primitive } from "@destyler-kit/react"
import { createSlotRecipeContext } from "../../styled-system"
import type { SlotRecipeProps } from "../../styled-system"

const {
  RecipeProvider: CheckboxRecipeProvider,
  PropsProvider: CheckboxPropsProvider,
  useRecipeProps: useCheckboxRecipeProps,
  withRootProvider,
  useStyles: useCheckboxStyles,
  withProvider,
  withContext,
} = /* @__PURE__ */ createSlotRecipeContext({ key: "checkbox" })
export {
  CheckboxRecipeProvider,
  CheckboxPropsProvider,
  useCheckboxRecipeProps,
  useCheckboxStyles,
}
export type CheckboxRootProps = Omit<
  Primitive.RootProps,
  keyof SlotRecipeProps<"checkbox">
> &
  SlotRecipeProps<"checkbox">
export const CheckboxRoot = withProvider(Primitive.Root, "root")
export type CheckboxRootProviderProps = Omit<
  Primitive.RootProviderProps,
  keyof SlotRecipeProps<"checkbox">
> &
  SlotRecipeProps<"checkbox">
export const CheckboxRootProvider = withRootProvider(
  Primitive.RootProvider,
  "root",
)
export const CheckboxRootSlot = withContext(Primitive.Root, "root")
export type CheckboxControlProps = Primitive.ControlProps
export const CheckboxControl = withContext(Primitive.Control, "control")
export type CheckboxIndicatorProps = Primitive.IndicatorProps
export const CheckboxIndicator = withContext(Primitive.Indicator, "indicator")
export type CheckboxLabelProps = Primitive.LabelProps
export const CheckboxLabel = withContext(Primitive.Label, "label")
export const CheckboxHiddenInput: typeof Primitive.HiddenInput =
  Primitive.HiddenInput
export const CheckboxGroup: typeof Primitive.Group = Primitive.Group
export const CheckboxContext: typeof Primitive.Context = Primitive.Context

export const CheckboxDescription = withContext(
  "p",
  "description",
  "rd-description",
)

export const CheckboxError = withContext("p", "error", "rd-error")
