"use client"

import { Combobox as Primitive, type CollectionItem } from "@destyler-kit/react"
import { createSlotRecipeContext } from "../../styled-system"
import type { SlotRecipeProps } from "../../styled-system"
import type { JSX, RefAttributes } from "react"

const {
  RecipeProvider: ComboboxRecipeProvider,
  PropsProvider: ComboboxPropsProvider,
  useRecipeProps: useComboboxRecipeProps,
  withRootProvider,
  useStyles: useComboboxStyles,
  withProvider,
  withContext,
} = /* @__PURE__ */ createSlotRecipeContext({
  key: "combobox",
  base: "rd-component rd-combobox",
})
export {
  ComboboxRecipeProvider,
  ComboboxPropsProvider,
  useComboboxRecipeProps,
  useComboboxStyles,
}
export type ComboboxRootProps<T extends CollectionItem> = Omit<
  Primitive.RootProps<T>,
  keyof SlotRecipeProps<"combobox">
> &
  SlotRecipeProps<"combobox">
export const ComboboxRoot = withProvider(Primitive.Root, "root") as <
  T extends CollectionItem,
>(
  props: ComboboxRootProps<T> & RefAttributes<HTMLDivElement>,
) => JSX.Element
export type ComboboxRootProviderProps<T extends CollectionItem> = Omit<
  Primitive.RootProviderProps<T>,
  keyof SlotRecipeProps<"combobox">
> &
  SlotRecipeProps<"combobox">
export const ComboboxRootProvider = withRootProvider(
  Primitive.RootProvider,
  "root",
) as <T extends CollectionItem>(
  props: ComboboxRootProviderProps<T> & RefAttributes<HTMLDivElement>,
) => JSX.Element
export const ComboboxRootSlot = withContext(
  Primitive.Root,
  "root",
) as typeof Primitive.Root
export type ComboboxLabelProps = Primitive.LabelProps
export const ComboboxLabel = withContext(Primitive.Label, "label")
export type ComboboxControlProps = Primitive.ControlProps
export const ComboboxControl = withContext(Primitive.Control, "control")
export type ComboboxInputProps = Primitive.InputProps
export const ComboboxInput = withContext(Primitive.Input, "input")
export type ComboboxClearTriggerProps = Primitive.ClearTriggerProps
export const ComboboxClearTrigger = withContext(
  Primitive.ClearTrigger,
  "clearTrigger",
)
export type ComboboxTriggerProps = Primitive.TriggerProps
export const ComboboxTrigger = withContext(Primitive.Trigger, "trigger")
export type ComboboxPositionerProps = Primitive.PositionerProps
export const ComboboxPositioner = withContext(
  Primitive.Positioner,
  "positioner",
)
export type ComboboxContentProps = Primitive.ContentProps
export const ComboboxContent = withContext(Primitive.Content, "content")
export type ComboboxItemProps = Primitive.ItemProps
export const ComboboxItem = withContext(Primitive.Item, "item")
export type ComboboxItemTextProps = Primitive.ItemTextProps
export const ComboboxItemText = withContext(Primitive.ItemText, "itemText")
export type ComboboxItemIndicatorProps = Primitive.ItemIndicatorProps
export const ComboboxItemIndicator = withContext(
  Primitive.ItemIndicator,
  "itemIndicator",
)
export const ComboboxContext: typeof Primitive.Context = Primitive.Context
export const ComboboxItemContext: typeof Primitive.ItemContext =
  Primitive.ItemContext
export const ComboboxItemGroup: typeof Primitive.ItemGroup = Primitive.ItemGroup
export const ComboboxItemGroupLabel: typeof Primitive.ItemGroupLabel =
  Primitive.ItemGroupLabel
export const ComboboxEmpty = withContext("p", "empty", "rd-combobox-empty")
export const ComboboxDescription = withContext(
  "p",
  "description",
  "rd-description",
)
