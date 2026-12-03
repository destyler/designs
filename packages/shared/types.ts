import type { ReadyRootOptions, ReadyInputRefOptions, ReadyTriggerRefOptions } from './legacy-root.js'
import type { ReadySlotProps, CheckboxSlot, SwitchSlot, SelectSlot, DialogSlot, ReadyRecipeOptions, CheckboxRecipeOptions, SelectRecipeOptions, RecipeOptions, ReadySize, ReadyRecipe } from '../system/src/recipe-contract.js'
export type { ClipboardSlot, ColorPickerSlot, EditSlot, QRCodeSlot, SignatureSlot, TimerSlot, FloatingPanelSlot, MenuSlot, PopoverSlot, ToastSlot, TooltipSlot, HoverCardSlot, TourSlot, CalendarSlot, CarouselSlot, CollapseSlot, NavigationMenuSlot, ScrollAreaSlot, SplitterSlot, StepsSlot, TreeSlot, TabsSlot, PaginationSlot, CollapsibleSlot, ProgressSlot, BreadcrumbsSlot, AvatarSlot, SeparatorSlot, AspectRatioSlot, FieldSlot, LabelSlot, FieldsetSlot, FileUploadSlot, ToggleSlot, ToggleGroupSlot, DynamicSlot, NumberInputSlot, ComboboxSlot, OTPInputSlot, RadioGroupSlot, SliderSlot, ReadySlotProps, CheckboxSlot, SwitchSlot, SelectSlot, DialogSlot, ReadyRecipeOptions, CheckboxRecipeOptions, SelectRecipeOptions, RecipeOptions, ReadySize, ReadyRecipe } from '../system/src/recipe-contract.js'
export type { ReadyRootOptions, ReadyInputRefOptions, ReadyTriggerRefOptions, ReadyRootProps } from './legacy-root.js'
/** Select option values must be unique and nonempty. Exact duplicates and "" are rejected; whitespace is preserved. Option labels must contain non-whitespace text. */
import type { Option } from './select-options.js'
export type { Option } from './select-options.js'
export type CheckboxProps = ReadyRootOptions & ReadyInputRefOptions & CheckboxRecipeOptions & { slotProps?: ReadySlotProps<CheckboxSlot>; label: string; description?: string; checked?: boolean; defaultChecked?: boolean; disabled?: boolean; required?: boolean; error?: string; name?: string; onCheckedChange?: (checked: boolean) => void };
export type SelectProps = ReadyRootOptions & ReadyTriggerRefOptions & SelectRecipeOptions & { slotProps?: ReadySlotProps<SelectSlot>; label: string; description?: string; options: Option[]; value?: string; defaultValue?: string; placeholder?: string; emptyMessage?: string; disabled?: boolean; required?: boolean; error?: string; name?: string; onValueChange?: (value: string) => void };
export type DialogProps = ReadyRootOptions & ReadyTriggerRefOptions & ReadyRecipeOptions & { slotProps?: ReadySlotProps<DialogSlot>; trigger: string; title: string; description?: string; closeLabel?: string; open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void };
/** Use checked for controlled state, or defaultChecked for an initial form reset baseline. */
export type SwitchProps = ReadyRootOptions & ReadyInputRefOptions & ReadyRecipeOptions & { slotProps?: ReadySlotProps<SwitchSlot>;
  label: string
  description?: string
  error?: string
  checked?: boolean
  defaultChecked?: boolean
  disabled?: boolean
  required?: boolean
  name?: string
  value?: string
  onCheckedChange?: (checked: boolean) => void
}
export type { ProgressProps } from './Progress.js'
export type { CollapsibleProps } from './Collapsible.js'
export type { PaginationProps } from './Pagination.js'
export type { TabsItem, TabsProps } from './Tabs.types.js'
export type { ToggleProps } from './Toggle.js'
export type { SeparatorProps } from './Separator.js'
export type { FieldsetProps } from './Fieldset.js'
export type { AvatarProps } from './Avatar.js'
export type { AspectRatioProps } from './AspectRatio.js'
export type { BreadcrumbsItem, BreadcrumbsProps } from './Breadcrumbs.js'
export type { RadioGroupItem, RadioGroupProps } from './RadioGroup.js'
export type { FieldProps } from './Field.js'
export type { LabelProps } from './Label.js'
export type { NumberInputProps } from './NumberInput.js'
export type { SliderProps } from './Slider.js'
export type { FileUploadProps } from './FileUpload.js'
export type { OTPInputProps } from './OTPInput.js'
export type { ScrollAreaProps } from './ScrollArea.js'
export type { CollapseItem, CollapseProps } from './Collapse.js'
export type { SplitterProps } from './Splitter.js'
export type { StepsItem, StepsProps } from './Steps.js'
export type { CarouselItem, CarouselProps } from './Carousel.js'
