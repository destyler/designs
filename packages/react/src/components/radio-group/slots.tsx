"use client"

import { Radio as Primitive } from "@destyler-kit/react"
import { createSlotRecipeContext } from "../../styled-system"
import type { SlotRecipeProps } from "../../styled-system"

const {
  RecipeProvider: RadioGroupRecipeProvider,
  PropsProvider: RadioGroupPropsProvider,
  useRecipeProps: useRadioGroupRecipeProps,
  withRootProvider,
  useStyles: useRadioGroupStyles,
  withProvider,
  withContext,
} = /* @__PURE__ */ createSlotRecipeContext({
  key: "radio-group",
  scope: "root",
  base: "rd-component rd-radio-group",
})
export {
  RadioGroupRecipeProvider,
  RadioGroupPropsProvider,
  useRadioGroupRecipeProps,
  useRadioGroupStyles,
}
export type RadioGroupRootProps = Omit<
  Primitive.RootProps,
  keyof SlotRecipeProps<"radio-group">
> &
  SlotRecipeProps<"radio-group">
export const RadioGroupRoot = withProvider(Primitive.Root, "root")
export type RadioGroupRootProviderProps = Omit<
  Primitive.RootProviderProps,
  keyof Omit<SlotRecipeProps<"radio-group">, "orientation">
> &
  Omit<SlotRecipeProps<"radio-group">, "orientation">
export const RadioGroupRootProvider = withRootProvider(
  Primitive.RootProvider,
  "root",
)
export const RadioGroupRootSlot = withContext(
  Primitive.Root,
  "root",
  "rd-component rd-radio-group",
)
export type RadioGroupLabelProps = Primitive.LabelProps
export const RadioGroupLabel = withContext(Primitive.Label, "label")
export type RadioGroupItemProps = Primitive.ItemProps
export const RadioGroupItem = withContext(Primitive.Item, "item")
export type RadioGroupItemControlProps = Primitive.ItemControlProps
export const RadioGroupItemControl = withContext(
  Primitive.ItemControl,
  "itemControl",
)
export type RadioGroupItemTextProps = Primitive.ItemTextProps
export const RadioGroupItemText = withContext(Primitive.ItemText, "itemText")
export const RadioGroupItemHiddenInput: typeof Primitive.ItemHiddenInput =
  Primitive.ItemHiddenInput
export const RadioGroupContext: typeof Primitive.Context = Primitive.Context
export const RadioGroupItemContext: typeof Primitive.ItemContext =
  Primitive.ItemContext
export const RadioGroupIndicator: typeof Primitive.Indicator =
  Primitive.Indicator
export const RadioGroupItems = withContext(
  "div",
  "items",
  "rd-radio-group-items",
)
