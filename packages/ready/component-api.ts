/**
 * Framework-independent component API resolution.
 *
 * Framework adapters own reactive state, lifecycle, native event bindings and
 * ID generation. This layer owns pure, deterministic prop routing and
 * normalization. It must not import a framework or emit arbitrary DOM props.
 */
export interface FieldBehaviorProps {
  name?: string
  required?: boolean
  disabled?: boolean
  error?: string
}
export interface FieldTextProps {
  description?: string
  error?: string
}
export interface FieldContextSnapshot {
  invalid?: boolean
  required?: boolean
  ariaDescribedby?: string
}
export interface FieldIds {
  description: string
  error: string
  empty?: string
}

/** Preserve ordering, remove blank and duplicate IDs, accept inherited ID lists. */
export function mergeDescriptionIds(...values: (string | undefined | false)[]): string | undefined {
  return [...new Set(values.filter(Boolean).join(' ').split(/\s+/).filter(Boolean))].join(' ') || undefined
}

/** Resolve only the attributes/slots Ready owns; explicit false remains false. */
export function resolveFieldApi(
  props: FieldBehaviorProps & FieldTextProps,
  ids: FieldIds,
  context?: FieldContextSnapshot,
  empty = false,
) {
  const hasDescription = Boolean(props.description?.trim())
  const invalid = Boolean(props.error) || Boolean(context?.invalid)
  const describedBy = mergeDescriptionIds(
    context?.ariaDescribedby,
    hasDescription && ids.description,
    Boolean(props.error) && ids.error,
    empty && ids.empty,
  )
  return {
    behavior: { name: props.name, disabled: props.disabled, required: props.required, invalid },
    accessibility: { describedBy, required: props.required ?? context?.required },
    text: { hasDescription, descriptionId: ids.description, errorId: ids.error, emptyId: ids.empty },
  }
}

/** Keep a requested controlled key until its async option becomes available. */
export function resolveSingleSelection(requested: string, options: readonly {value: string}[]) {
  return {
    requested,
    primitiveValue: requested ? [requested] : [],
    visibleValue: options.some(option => option.value === requested) ? requested : '',
  }
}

/** The consumer's single-select event exposes one scalar, never the primitive payload. */
export function toSingleSelection(values: readonly string[]): string {
  return values[0] ?? ''
}

/** Native wrapper customization; primitive-owned state/ARIA is not forwarded. */
export interface ReadyRootProps {
  id?: string
  className?: string
  title?: string
  data?: Readonly<Record<string, string | number | boolean | undefined>>
}
export interface ReadyRootOptions {
  rootProps?: ReadyRootProps
  /** The outer div, not a primitive control or hidden native input. */
  rootRef?: (element: HTMLDivElement | null) => void
}
const reservedData = new Set(['scope', 'part', 'state'])
export function resolveRootApi(props?: ReadyRootProps, base = 'rd-component') {
  const attributes: Record<string, string | undefined> = {}
  if (typeof props?.id === 'string') attributes.id = props.id
  if (typeof props?.title === 'string') attributes.title = props.title
  for (const [key, value] of Object.entries(props?.data ?? {})) {
    if (!/^[a-z][a-z0-9-]*$/.test(key) || reservedData.has(key) || key.startsWith('rd-')) continue
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') attributes['data-' + key] = String(value)
  }
  const className = typeof props?.className === 'string' ? props.className.trim() : ''
  return { attributes, className: [base, className].filter(Boolean).join(' ') }
}

/** Adapters call this after commit, and dispose before callback replacement/unmount. */
export function attachRootRef(callback: ReadyRootOptions['rootRef'], element: HTMLDivElement | undefined | null) {
  if (!callback || !element) return
  callback(element)
  return () => callback(null)
}

/** Native focus targets are distinct from the outer layout wrapper. */
export interface ReadyInputRefOptions {
  inputRef?: (element: HTMLInputElement | null) => void
}
export interface ReadyTriggerRefOptions {
  triggerRef?: (element: HTMLButtonElement | null) => void
}
const nativeControl = {
  checkbox: 'input[type="checkbox"]',
  switch: 'input[type="checkbox"]',
  select: 'button[data-scope="select"][data-part="trigger"]',
  dialog: 'button[data-scope="dialog"][data-part="trigger"]',
} as const
type NativeControl = keyof typeof nativeControl
type NativeElement<F extends NativeControl> = F extends 'checkbox' | 'switch' ? HTMLInputElement : HTMLButtonElement
/** The pilot controls have one stable, always-mounted focus target. Never bind a nested Ready component. */
export function attachNativeRef<F extends NativeControl>(
  family: F,
  callback: ((element: NativeElement<F> | null) => void) | undefined,
  wrapper: HTMLDivElement | undefined | null,
) {
  if (!callback || !wrapper) return
  const element = [...wrapper.querySelectorAll<NativeElement<F>>(nativeControl[family])]
    .find(node => node.closest('.rd-component') === wrapper)
  if (!element) return
  callback(element)
  return () => callback(null)
}

/** Visual slot overrides are intentionally distinct from behavior and native refs. */
export type ReadySlotProps<Slot extends string> = Partial<Record<Slot, { className?: string }>>
export type CheckboxSlot = 'root' | 'control' | 'indicator' | 'label' | 'description' | 'error'
export type SwitchSlot = 'root' | 'control' | 'thumb' | 'label' | 'description' | 'error'
export type SelectSlot = 'root' | 'control' | 'trigger' | 'valueText' | 'indicator' | 'label' | 'positioner' | 'content' | 'item' | 'itemText' | 'itemIndicator' | 'description' | 'empty' | 'error'
export type DialogSlot = 'trigger' | 'backdrop' | 'positioner' | 'content' | 'title' | 'description' | 'body' | 'closeTrigger'

/** Resolve just the requested visual slot, preserving Ready's mandatory CSS hooks. */
export function resolveSlotClass<Slot extends string>(slots: ReadySlotProps<Slot> | undefined, slot: Slot, base?: string) {
  const custom = slots?.[slot]?.className
  return [base, typeof custom === 'string' ? custom.trim() : ''].filter(Boolean).join(' ') || undefined
}

/** Shared recipe input, separate from field behavior and visual slot classes. */
export type ReadySize = 'sm' | 'md' | 'lg'
export type ReadyRecipe = 'checkbox' | 'switch' | 'select' | 'dialog'
export interface ReadyRecipeOptions { size?: ReadySize }

/** Only known variants are translated to private wrapper metadata. */
export function resolveRecipeApi(recipe: ReadyRecipe, options: ReadyRecipeOptions) {
  const size = options.size === 'sm' || options.size === 'lg' ? options.size : 'md'
  return { 'data-rd-recipe': recipe, 'data-rd-size': size }
}

export type NumberInputSlot = 'root' | 'label' | 'control' | 'decrementTrigger' | 'input' | 'incrementTrigger' | 'description' | 'error'
export type ComboboxSlot = 'root' | 'label' | 'control' | 'input' | 'clearTrigger' | 'trigger' | 'positioner' | 'content' | 'item' | 'itemText' | 'itemIndicator' | 'empty' | 'description'
export type OTPInputSlot = 'root' | 'label' | 'control' | 'input'
export type RadioGroupSlot = 'root' | 'label' | 'items' | 'item' | 'itemControl' | 'itemText'
export type SliderSlot = 'root' | 'label' | 'controlWrap' | 'control' | 'track' | 'range' | 'thumb'

export type FieldSlot = 'root' | 'label' | 'input' | 'description' | 'error'
export type LabelSlot = 'root'
export type FieldsetSlot = 'root' | 'legend' | 'description'
export type FileUploadSlot = 'root' | 'label' | 'trigger' | 'itemGroup' | 'item' | 'itemName' | 'itemDeleteTrigger' | 'status'
export type ToggleSlot = 'root'
export type ToggleGroupSlot = 'root' | 'item'
export type DynamicSlot = 'root' | 'label' | 'control' | 'item' | 'itemPreview' | 'itemText' | 'itemDeleteTrigger' | 'input' | 'clearTrigger' | 'addTrigger' | 'count' | 'hint' | 'error'

export type TabsSlot = 'root' | 'list' | 'trigger' | 'content'
export type PaginationSlot = 'root' | 'prevTrigger' | 'item' | 'ellipsis' | 'nextTrigger'
export type CollapsibleSlot = 'root' | 'trigger' | 'content'
export type ProgressSlot = 'root' | 'track' | 'range' | 'label'
export type BreadcrumbsSlot = 'root' | 'list' | 'item' | 'separator' | 'link'
export type AvatarSlot = 'root' | 'image' | 'fallback'
export type SeparatorSlot = 'root'
export type AspectRatioSlot = 'root' | 'content'

export type CalendarSlot = 'root' | 'view' | 'prevTrigger' | 'nextTrigger' | 'table' | 'tableHead' | 'tableRow' | 'tableHeader' | 'tableBody' | 'tableCell' | 'tableCellTrigger' | 'header' | 'month'
export type CarouselSlot = 'root' | 'itemGroup' | 'item' | 'control' | 'prevTrigger' | 'indicatorGroup' | 'indicator' | 'nextTrigger' | 'status'
export type CollapseSlot = 'root' | 'item' | 'itemTrigger' | 'itemIndicator' | 'itemContent' | 'heading'
export type NavigationMenuSlot = 'root' | 'list' | 'item' | 'trigger' | 'content' | 'panelLinks' | 'link'
export type ScrollAreaSlot = 'root' | 'viewport' | 'content'
export type SplitterSlot = 'root' | 'panel' | 'resizeTrigger'
export type StepsSlot = 'primitiveRoot' | 'prevTrigger' | 'nextTrigger' | 'root' | 'list' | 'description' | 'actions' | 'item' | 'status'
export type TreeSlot = 'root' | 'label' | 'tree' | 'branch' | 'branchControl' | 'branchTrigger' | 'branchIndicator' | 'branchText' | 'branchContent' | 'item' | 'itemText' | 'itemIndicator'

export type FloatingPanelSlot = 'trigger' | 'positioner' | 'content' | 'header' | 'dragTrigger' | 'title' | 'closeTrigger' | 'body' | 'hint'
export type MenuSlot = 'trigger' | 'positioner' | 'content' | 'item' | 'root'
export type PopoverSlot = 'trigger' | 'positioner' | 'content' | 'title' | 'description' | 'closeTrigger' | 'body'
export type ToastSlot = 'root' | 'title' | 'description' | 'closeTrigger' | 'region' | 'body'
export type TooltipSlot = 'trigger' | 'positioner' | 'content'
export type HoverCardSlot = 'root' | 'trigger' | 'positioner' | 'content' | 'title' | 'description'
export type TourSlot = 'trigger' | 'header' | 'actions' | 'content' | 'progress' | 'closeTrigger' | 'title' | 'description' | 'backTrigger' | 'nextTrigger'

export type ClipboardSlot = 'root' | 'label' | 'control' | 'input' | 'copyTrigger' | 'status'
export type ColorPickerSlot = 'root' | 'control' | 'valueSwatch' | 'swatchGroup' | 'swatchTrigger' | 'label' | 'input'
export type EditSlot = 'root' | 'label' | 'area' | 'preview' | 'input' | 'control' | 'editTrigger' | 'submitTrigger' | 'cancelTrigger'
export type QRCodeSlot = 'root' | 'frame' | 'pattern'
export type SignatureSlot = 'root' | 'label' | 'hint' | 'control' | 'guide' | 'segment' | 'segmentPath' | 'actions' | 'status' | 'clearTrigger'
export type TimerSlot = 'root' | 'area' | 'control' | 'actionTrigger' | 'resetTrigger'
