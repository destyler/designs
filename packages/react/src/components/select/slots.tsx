"use client"

import { Select as Primitive } from "@destyler-kit/react"
import { createSlotRecipeContext } from "../../styled-system"
import type { SlotRecipeProps } from "../../styled-system"
import type { CollectionItem } from "@destyler-kit/react"
import type { JSX, RefAttributes } from "react"

const {
  RecipeProvider: SelectRecipeProvider,
  PropsProvider: SelectPropsProvider,
  useRecipeProps: useSelectRecipeProps,
  withRootProvider,
  useStyles: useSelectStyles,
  withProvider,
  withContext,
} = /* @__PURE__ */ createSlotRecipeContext({ key: "select" })
export {
  SelectRecipeProvider,
  SelectPropsProvider,
  useSelectRecipeProps,
  useSelectStyles,
}
export type SelectRootProps<T extends CollectionItem> = Omit<
  Primitive.RootProps<T>,
  keyof SlotRecipeProps<"select">
> &
  SlotRecipeProps<"select">
export const SelectRoot = withProvider(Primitive.Root, "root") as <
  T extends CollectionItem,
>(
  props: SelectRootProps<T> & RefAttributes<HTMLDivElement>,
) => JSX.Element
export type SelectRootProviderProps<T extends CollectionItem> = Omit<
  Primitive.RootProviderProps<T>,
  keyof SlotRecipeProps<"select">
> &
  SlotRecipeProps<"select">
export const SelectRootProvider = withRootProvider(
  Primitive.RootProvider,
  "root",
) as <T extends CollectionItem>(
  props: SelectRootProviderProps<T> & RefAttributes<HTMLDivElement>,
) => JSX.Element
export const SelectRootSlot = withContext(
  Primitive.Root,
  "root",
) as typeof Primitive.Root
export type SelectLabelProps = Primitive.LabelProps
export const SelectLabel = withContext(Primitive.Label, "label")
export type SelectControlProps = Primitive.ControlProps
export const SelectControl = withContext(Primitive.Control, "control")
export type SelectTriggerProps = Primitive.TriggerProps
export const SelectTrigger = withContext(Primitive.Trigger, "trigger")
export type SelectValueTextProps = Primitive.ValueTextProps
export const SelectValueText = withContext(Primitive.ValueText, "valueText")
export type SelectIndicatorProps = Primitive.IndicatorProps
export const SelectIndicator = withContext(Primitive.Indicator, "indicator")
export type SelectPositionerProps = Primitive.PositionerProps
export const SelectPositioner = withContext(Primitive.Positioner, "positioner")
export type SelectContentProps = Primitive.ContentProps
export const SelectContent = withContext(Primitive.Content, "content")
export type SelectItemProps = Primitive.ItemProps
export const SelectItem = withContext(Primitive.Item, "item")
export type SelectItemTextProps = Primitive.ItemTextProps
export const SelectItemText = withContext(Primitive.ItemText, "itemText")
export type SelectItemIndicatorProps = Primitive.ItemIndicatorProps
export const SelectItemIndicator = withContext(
  Primitive.ItemIndicator,
  "itemIndicator",
)
export const SelectHiddenSelect: typeof Primitive.HiddenSelect =
  Primitive.HiddenSelect
export const SelectClearTrigger: typeof Primitive.ClearTrigger =
  Primitive.ClearTrigger
export const SelectList: typeof Primitive.List = Primitive.List
export const SelectItemGroup: typeof Primitive.ItemGroup = Primitive.ItemGroup
export const SelectItemGroupLabel: typeof Primitive.ItemGroupLabel =
  Primitive.ItemGroupLabel
export const SelectContext: typeof Primitive.Context = Primitive.Context
export const SelectItemContext: typeof Primitive.ItemContext =
  Primitive.ItemContext

export const SelectDescription = withContext(
  "p",
  "description",
  "rd-description",
)

export const SelectEmpty = withContext("p", "empty", "rd-empty")

export const SelectError = withContext("p", "error", "rd-error")
