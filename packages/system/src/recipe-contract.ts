import { overlayContracts } from "./contracts/overlay.js"
import { collectionContracts } from "./contracts/collection.js"
import { formContracts } from "./contracts/form.js"
import { layoutContracts } from "./contracts/layout.js"
/** Static component anatomy, finite recipe values and class resolution. No DOM or framework dependencies. */
/** Visual slot overrides are intentionally distinct from behavior and native refs. */
export type ReadySlotProps<Slot extends string> = Partial<
  Record<Slot, { className?: string }>
>
export type CheckboxSlot = (typeof readyRecipeContracts.checkbox.slots)[number]
export type SwitchSlot = (typeof readyRecipeContracts.switch.slots)[number]
export type SelectSlot = (typeof readyRecipeContracts.select.slots)[number]
export type DialogSlot = (typeof readyRecipeContracts.dialog.slots)[number]

/** Resolve just the requested visual slot, preserving Ready's mandatory CSS hooks. */
export function resolveSlotClass<Slot extends string>(
  slots: ReadySlotProps<Slot> | undefined,
  slot: Slot,
  base?: string,
) {
  const custom = slots?.[slot]?.className
  return (
    [base, typeof custom === "string" ? custom.trim() : ""]
      .filter(Boolean)
      .join(" ") || undefined
  )
}

/** Shared recipe input, separate from field behavior and visual slot classes. */
export const readyRecipeContracts = {
  ...layoutContracts,
  ...formContracts,
  ...collectionContracts,
  ...overlayContracts,
  toggle: {
    targets: {},
    slots: ["root"],
    variants: { size: ["sm", "md", "lg"], variant: ["outline", "solid"] },
    defaults: { size: "md", variant: "outline" },
  },
  progress: {
    compatibleSlotSets: [["root", "track", "range", "label"]],
    targets: {
      root: ":scope",
      label: ".rd-progress-label",
      valueText: ".rd-progress-value",
    },
    slots: ["root", "track", "range", "label", "valueText"],
    variants: { size: ["sm", "md", "lg"] },
    defaults: { size: "md" },
  },
  collapsible: {
    targets: { root: ":scope" },
    slots: ["root", "trigger", "content"],
    variants: { size: ["sm", "md", "lg"] },
    defaults: { size: "md" },
  },
  checkbox: {
    targets: { description: ".rd-description", error: ".rd-error" },
    slots: ["root", "control", "indicator", "label", "description", "error"],
    variants: { size: ["sm", "md", "lg"], variant: ["solid", "outline"] },
    defaults: { size: "md", variant: "solid" },
  },
  select: {
    targets: {
      description: ".rd-description",
      empty: ".rd-empty",
      error: ".rd-error",
    },
    slots: [
      "root",
      "control",
      "trigger",
      "valueText",
      "indicator",
      "label",
      "positioner",
      "content",
      "item",
      "itemText",
      "itemIndicator",
      "description",
      "empty",
      "error",
    ],
    variants: { size: ["sm", "md", "lg"], variant: ["outline", "filled"] },
    defaults: { size: "md", variant: "outline" },
  },
  switch: {
    targets: { description: ".rd-description", error: ".rd-error" },
    slots: ["root", "control", "thumb", "label", "description", "error"],
    variants: { size: ["sm", "md", "lg"] },
    defaults: { size: "md" },
  },
  dialog: {
    targets: { body: ".rd-dialog-body" },
    slots: [
      "trigger",
      "backdrop",
      "positioner",
      "content",
      "title",
      "description",
      "body",
      "closeTrigger",
    ],
    variants: { size: ["sm", "md", "lg"] },
    defaults: { size: "md" },
  },
  "radio-group": {
    targets: { root: ":scope", items: ".rd-radio-group-items" },
    slots: ["root", "label", "items", "item", "itemControl", "itemText"],
    variants: {
      size: ["sm", "md", "lg"],
      orientation: ["horizontal", "vertical"],
    },
    defaults: { size: "md", orientation: "vertical" },
  },
  slider: {
    compatibleSlotSets: [
      ["root", "label", "controlWrap", "control", "track", "range", "thumb"],
    ],
    targets: { root: ":scope", controlWrap: ".rd-slider-control-wrap" },
    slots: [
      "root",
      "label",
      "controlWrap",
      "control",
      "track",
      "range",
      "thumb",
      "valueText",
    ],
    variants: {
      size: ["sm", "md", "lg"],
      orientation: ["horizontal", "vertical"],
    },
    defaults: { size: "md", orientation: "horizontal" },
  },
  "number-input": {
    targets: { description: ".rd-description", error: ".rd-error" },
    slots: [
      "root",
      "label",
      "control",
      "decrementTrigger",
      "input",
      "incrementTrigger",
      "description",
      "error",
    ],
    variants: { size: ["sm", "md", "lg"] },
    defaults: { size: "md" },
  },
  autocomplete: {
    targets: {},
    slots: [
      "root",
      "label",
      "control",
      "input",
      "anchor",
      "positioner",
      "content",
      "item",
      "itemText",
      "empty",
      "description",
    ],
    variants: { size: ["sm", "md", "lg"] },
    defaults: { size: "md" },
  },
  combobox: {
    targets: { description: ".rd-description", empty: ".rd-combobox-empty" },
    slots: [
      "root",
      "label",
      "control",
      "input",
      "clearTrigger",
      "trigger",
      "positioner",
      "content",
      "item",
      "itemText",
      "itemIndicator",
      "empty",
      "description",
    ],
    variants: { size: ["sm", "md", "lg"] },
    defaults: { size: "md" },
  },
} as const

/** Orientation is both native behavior and visual metadata, not just a style prop. */
export function resolveOrientation(
  recipe: "radio-group" | "slider",
  value: unknown,
): "horizontal" | "vertical" {
  return value === "horizontal" || value === "vertical"
    ? value
    : readyRecipeContracts[recipe].defaults.orientation
}

export type ReadyRecipe = keyof typeof readyRecipeContracts
export type RecipeSlot<R extends ReadyRecipe> =
  (typeof readyRecipeContracts)[R]["slots"][number]
export type ReadySize =
  (typeof readyRecipeContracts.checkbox.variants.size)[number]
type VariantValues<R extends ReadyRecipe> =
  (typeof readyRecipeContracts)[R]["variants"]
export type RecipeOptions<R extends ReadyRecipe> = {
  [Axis in keyof VariantValues<R>]?: VariantValues<R>[Axis] extends readonly (infer Value)[]
    ? Value
    : never
}
export interface ReadyRecipeOptions {
  size?: ReadySize
}
// Keep concrete interface keys so Vue's SFC compiler can extract runtime props.
export interface CheckboxRecipeOptions extends ReadyRecipeOptions {
  variant?: RecipeOptions<"checkbox">["variant"]
}
export interface SelectRecipeOptions extends ReadyRecipeOptions {
  variant?: RecipeOptions<"select">["variant"]
}

/** Split visual metadata from behavior; invalid untyped values fall back to defaults.
 * The compiler validates the same component contracts before emitting a recipe.
 */
export function resolveRecipeApi<R extends ReadyRecipe>(
  recipe: R,
  options: RecipeOptions<R>,
) {
  const contract = readyRecipeContracts[recipe]
  const values = options as Record<string, unknown>
  const defaults = contract.defaults as Record<string, string>
  const attributes: Record<string, string> = { "data-rd-recipe": recipe }
  for (const [axis, supported] of Object.entries(contract.variants)) {
    const requested = values[axis]
    attributes["data-rd-" + axis] =
      typeof requested === "string" &&
      (supported as readonly string[]).includes(requested)
        ? requested
        : defaults[axis]
  }
  return attributes
}

export type NumberInputSlot =
  (typeof readyRecipeContracts)["number-input"]["slots"][number]
export type ComboboxSlot =
  (typeof readyRecipeContracts)["combobox"]["slots"][number]
export type OTPInputSlot = "root" | "label" | "control" | "input"
export type RadioGroupSlot =
  (typeof readyRecipeContracts)["radio-group"]["slots"][number]
export type SliderSlot =
  (typeof readyRecipeContracts)["slider"]["slots"][number]

export type FieldSlot = "root" | "label" | "input" | "description" | "error"
export type LabelSlot = "root"
export type FieldsetSlot = "root" | "legend" | "description"
export type FileUploadSlot =
  | "root"
  | "label"
  | "trigger"
  | "itemGroup"
  | "item"
  | "itemName"
  | "itemDeleteTrigger"
  | "status"
export type ToggleSlot = "root"
export type ToggleGroupSlot = "root" | "item"
export type DynamicSlot =
  | "root"
  | "label"
  | "control"
  | "item"
  | "itemPreview"
  | "itemText"
  | "itemDeleteTrigger"
  | "input"
  | "clearTrigger"
  | "addTrigger"
  | "count"
  | "hint"
  | "error"

export type TabsSlot = "root" | "list" | "trigger" | "content" | "indicator"
export type PaginationSlot =
  | "root"
  | "prevTrigger"
  | "item"
  | "ellipsis"
  | "nextTrigger"
export type CollapsibleSlot = "root" | "trigger" | "content"
export type ProgressSlot = (typeof readyRecipeContracts.progress.slots)[number]
export type BreadcrumbsSlot = "root" | "list" | "item" | "separator" | "link"
export type AvatarGroupSlot =
  (typeof readyRecipeContracts)["avatar-group"]["slots"][number]
export type AvatarSlot =
  (typeof readyRecipeContracts)["avatar"]["slots"][number]
export type SeparatorSlot = "root"
export type AspectRatioSlot = "root" | "content"

export type CalendarSlot = (typeof readyRecipeContracts.calendar.slots)[number]
export type CarouselSlot =
  | "root"
  | "itemGroup"
  | "item"
  | "control"
  | "prevTrigger"
  | "indicatorGroup"
  | "indicator"
  | "nextTrigger"
  | "status"
export type CollapseSlot =
  | "root"
  | "item"
  | "itemTrigger"
  | "itemIndicator"
  | "itemContent"
  | "heading"
export type NavigationMenuSlot =
  | "root"
  | "list"
  | "item"
  | "trigger"
  | "content"
  | "panelLinks"
  | "link"
export type ScrollAreaSlot =
  | "root"
  | "viewport"
  | "content"
  | "scrollbar"
  | "thumb"
  | "corner"
export type SplitterSlot = "root" | "panel" | "resizeTrigger"
export type StepsSlot =
  | "primitiveRoot"
  | "prevTrigger"
  | "nextTrigger"
  | "root"
  | "list"
  | "description"
  | "actions"
  | "item"
  | "status"
export type TreeSlot =
  | "root"
  | "label"
  | "tree"
  | "branch"
  | "branchControl"
  | "branchTrigger"
  | "branchIndicator"
  | "branchText"
  | "branchContent"
  | "item"
  | "itemText"
  | "itemIndicator"

export type FloatingPanelSlot =
  | "trigger"
  | "positioner"
  | "content"
  | "header"
  | "dragTrigger"
  | "title"
  | "closeTrigger"
  | "body"
  | "hint"
export type MenuSlot = "trigger" | "positioner" | "content" | "item" | "root"
export type PopoverSlot =
  | "trigger"
  | "positioner"
  | "content"
  | "arrow"
  | "arrowTip"
  | "title"
  | "description"
  | "closeTrigger"
  | "body"
export type ToastSlot =
  | "root"
  | "title"
  | "description"
  | "closeTrigger"
  | "region"
  | "body"
export type TooltipSlot =
  | "root"
  | "trigger"
  | "positioner"
  | "content"
  | "arrow"
  | "arrowTip"
export type HoverCardSlot =
  | "root"
  | "trigger"
  | "positioner"
  | "content"
  | "title"
  | "description"
export type TourSlot =
  | "trigger"
  | "header"
  | "actions"
  | "content"
  | "progress"
  | "closeTrigger"
  | "title"
  | "description"
  | "backTrigger"
  | "nextTrigger"
  | "positioner"
  | "backdrop"
  | "spotlight"
  | "arrow"
  | "arrowTip"
  | "indicator"

export type ClipboardSlot =
  | "root"
  | "label"
  | "control"
  | "input"
  | "copyTrigger"
  | "status"
export type ColorPickerSlot =
  | "root"
  | "control"
  | "valueSwatch"
  | "swatchFrame"
  | "swatchGroup"
  | "swatchTrigger"
  | "label"
  | "input"
  | "trigger"
  | "positioner"
  | "content"
  | "panel"
  | "area"
  | "areaBackground"
  | "areaThumb"
  | "hueSlider"
  | "alphaSlider"
  | "channelSliderTrack"
  | "channelSliderThumb"
  | "footer"
  | "actions"
  | "clearTrigger"
  | "confirmTrigger"
export type EditSlot =
  | "root"
  | "label"
  | "area"
  | "preview"
  | "input"
  | "control"
  | "editTrigger"
  | "submitTrigger"
  | "cancelTrigger"
export type QRCodeSlot = "root" | "frame" | "pattern"
export type SignatureSlot =
  | "root"
  | "label"
  | "hint"
  | "control"
  | "guide"
  | "segment"
  | "segmentPath"
  | "actions"
  | "status"
  | "clearTrigger"
export type TimerSlot =
  | "root"
  | "area"
  | "control"
  | "actionTrigger"
  | "resetTrigger"
