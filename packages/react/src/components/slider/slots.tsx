"use client"

import { Slider as Primitive } from "@destyler-kit/react"
import { createSlotRecipeContext } from "../../styled-system"
import type { SlotRecipeProps } from "../../styled-system"

const {
  RecipeProvider: SliderRecipeProvider,
  PropsProvider: SliderPropsProvider,
  useRecipeProps: useSliderRecipeProps,
  withRootProvider,
  useStyles: useSliderStyles,
  withProvider,
  withContext,
} = /* @__PURE__ */ createSlotRecipeContext({
  key: "slider",
  scope: "root",
  base: "rd-component rd-slider",
})
export {
  SliderRecipeProvider,
  SliderPropsProvider,
  useSliderRecipeProps,
  useSliderStyles,
}
export type SliderRootProps = Omit<
  Primitive.RootProps,
  keyof SlotRecipeProps<"slider">
> &
  SlotRecipeProps<"slider">
export const SliderRoot = withProvider(Primitive.Root, "root")
export type SliderRootProviderProps = Omit<
  Primitive.RootProviderProps,
  keyof Omit<SlotRecipeProps<"slider">, "orientation">
> &
  Omit<SlotRecipeProps<"slider">, "orientation">
export const SliderRootProvider = withRootProvider(
  Primitive.RootProvider,
  "root",
)
export const SliderRootSlot = withContext(
  Primitive.Root,
  "root",
  "rd-component rd-slider",
)
export type SliderLabelProps = Primitive.LabelProps
export const SliderLabel = withContext(Primitive.Label, "label")
export type SliderControlProps = Primitive.ControlProps
export const SliderControl = withContext(Primitive.Control, "control")
export type SliderTrackProps = Primitive.TrackProps
export const SliderTrack = withContext(Primitive.Track, "track")
export type SliderRangeProps = Primitive.RangeProps
export const SliderRange = withContext(Primitive.Range, "range")
export type SliderThumbProps = Primitive.ThumbProps
export const SliderThumb = withContext(Primitive.Thumb, "thumb")
export const SliderValueText = withContext(Primitive.ValueText, "valueText")
export const SliderHiddenInput: typeof Primitive.HiddenInput =
  Primitive.HiddenInput
export const SliderContext: typeof Primitive.Context = Primitive.Context
export const SliderMarker: typeof Primitive.Marker = Primitive.Marker
export const SliderMarkerGroup: typeof Primitive.MarkerGroup =
  Primitive.MarkerGroup
export const SliderDraggingIndicator: typeof Primitive.DraggingIndicator =
  Primitive.DraggingIndicator
export const SliderControlWrap = withContext(
  "div",
  "controlWrap",
  "rd-slider-control-wrap",
)
