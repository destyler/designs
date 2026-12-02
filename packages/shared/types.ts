import type { ReadyRootOptions, ReadyInputRefOptions, ReadyTriggerRefOptions, ReadySlotProps, CheckboxSlot, SwitchSlot, SelectSlot, DialogSlot, ReadyRecipeOptions, CheckboxRecipeOptions, SelectRecipeOptions, RecipeOptions, ReadySize, ReadyRecipe } from './component-api'
export type { ClipboardSlot, ColorPickerSlot, EditSlot, QRCodeSlot, SignatureSlot, TimerSlot, FloatingPanelSlot, MenuSlot, PopoverSlot, ToastSlot, TooltipSlot, HoverCardSlot, TourSlot, CalendarSlot, CarouselSlot, CollapseSlot, NavigationMenuSlot, ScrollAreaSlot, SplitterSlot, StepsSlot, TreeSlot, TabsSlot, PaginationSlot, CollapsibleSlot, ProgressSlot, BreadcrumbsSlot, AvatarSlot, SeparatorSlot, AspectRatioSlot, FieldSlot, LabelSlot, FieldsetSlot, FileUploadSlot, ToggleSlot, ToggleGroupSlot, DynamicSlot, NumberInputSlot, ComboboxSlot, OTPInputSlot, RadioGroupSlot, SliderSlot, ReadyRootOptions, ReadyInputRefOptions, ReadyTriggerRefOptions, ReadyRootProps, ReadySlotProps, CheckboxSlot, SwitchSlot, SelectSlot, DialogSlot, ReadyRecipeOptions, CheckboxRecipeOptions, SelectRecipeOptions, RecipeOptions, ReadySize, ReadyRecipe } from './component-api'
/** Select option values must be unique and nonempty. Exact duplicates and "" are rejected; whitespace is preserved. Option labels must contain non-whitespace text. */
export type Option = { value: string; label: string; disabled?: boolean };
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
export type { ProgressProps } from './Progress'
export type { CollapsibleProps } from './Collapsible'
export type { PaginationProps } from './Pagination'
export type { TabsItem, TabsProps } from './Tabs.types'
export type { ToggleProps } from './Toggle'
export type { SeparatorProps } from './Separator'
export type { FieldsetProps } from './Fieldset'
export type { AvatarProps } from './Avatar'
export type { AspectRatioProps } from './AspectRatio'
export type { BreadcrumbsItem, BreadcrumbsProps } from './Breadcrumbs'
export type { RadioGroupItem, RadioGroupProps } from './RadioGroup'
export type { FieldProps } from './Field'
export type { LabelProps } from './Label'
export type { NumberInputProps } from './NumberInput'
export type { SliderProps } from './Slider'
export type { FileUploadProps } from './FileUpload'
export type { OTPInputProps } from './OTPInput'
export type { ScrollAreaProps } from './ScrollArea'
export type { CollapseItem, CollapseProps } from './Collapse'
export type { SplitterProps } from './Splitter'
export type { StepsItem, StepsProps } from './Steps'
export type { CarouselItem, CarouselProps } from './Carousel'
