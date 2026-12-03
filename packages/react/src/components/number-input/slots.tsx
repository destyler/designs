"use client"

import { NumberInput as Primitive } from "@destyler-kit/react"
import { createSlotRecipeContext } from "../../styled-system"
import type { SlotRecipeProps } from "../../styled-system"

const {
  RecipeProvider: NumberInputRecipeProvider,
  PropsProvider: NumberInputPropsProvider,
  useRecipeProps: useNumberInputRecipeProps,
  withRootProvider,
  useStyles: useNumberInputStyles,
  withProvider,
  withContext,
} = /* @__PURE__ */ createSlotRecipeContext({ key: "number-input" })
export {
  NumberInputRecipeProvider,
  NumberInputPropsProvider,
  useNumberInputRecipeProps,
  useNumberInputStyles,
}
export type NumberInputRootProps = Omit<
  Primitive.RootProps,
  keyof SlotRecipeProps<"number-input">
> &
  SlotRecipeProps<"number-input">
export const NumberInputRoot = withProvider(Primitive.Root, "root")
export type NumberInputRootProviderProps = Omit<
  Primitive.RootProviderProps,
  keyof SlotRecipeProps<"number-input">
> &
  SlotRecipeProps<"number-input">
export const NumberInputRootProvider = withRootProvider(
  Primitive.RootProvider,
  "root",
)
export const NumberInputRootSlot = withContext(Primitive.Root, "root")
export type NumberInputLabelProps = Primitive.LabelProps
export const NumberInputLabel = withContext(Primitive.Label, "label")
export type NumberInputControlProps = Primitive.ControlProps
export const NumberInputControl = withContext(Primitive.Control, "control")
export type NumberInputDecrementTriggerProps = Primitive.DecrementTriggerProps
export const NumberInputDecrementTrigger = withContext(
  Primitive.DecrementTrigger,
  "decrementTrigger",
)
export type NumberInputInputProps = Primitive.InputProps
export const NumberInputInput = withContext(Primitive.Input, "input")
export type NumberInputIncrementTriggerProps = Primitive.IncrementTriggerProps
export const NumberInputIncrementTrigger = withContext(
  Primitive.IncrementTrigger,
  "incrementTrigger",
)
export const NumberInputContext: typeof Primitive.Context = Primitive.Context
export const NumberInputDescription = withContext(
  "p",
  "description",
  "rd-description",
)
export const NumberInputError = withContext("p", "error", "rd-error")
