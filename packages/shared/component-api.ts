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
export type NativeControl = keyof typeof nativeControl
export type NativeElement<F extends NativeControl> = F extends 'checkbox' | 'switch' ? HTMLInputElement : HTMLButtonElement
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
export type CheckboxSlot = (typeof readyRecipeContracts.checkbox.slots)[number]
export type SwitchSlot = (typeof readyRecipeContracts.switch.slots)[number]
export type SelectSlot = (typeof readyRecipeContracts.select.slots)[number]
export type DialogSlot = (typeof readyRecipeContracts.dialog.slots)[number]

/** Resolve just the requested visual slot, preserving Ready's mandatory CSS hooks. */
export function resolveSlotClass<Slot extends string>(slots: ReadySlotProps<Slot> | undefined, slot: Slot, base?: string) {
  const custom = slots?.[slot]?.className
  return [base, typeof custom === 'string' ? custom.trim() : ''].filter(Boolean).join(' ') || undefined
}

/** Shared recipe input, separate from field behavior and visual slot classes. */
export const readyRecipeContracts = {
  checkbox: { targets: { description: '.rd-description', error: '.rd-error' }, slots: ['root', 'control', 'indicator', 'label', 'description', 'error'], variants: { size: ['sm', 'md', 'lg'], variant: ['solid', 'outline'] }, defaults: { size: 'md', variant: 'solid' } },
  select: { targets: { description: '.rd-description', empty: '.rd-empty', error: '.rd-error' }, slots: ['root', 'control', 'trigger', 'valueText', 'indicator', 'label', 'positioner', 'content', 'item', 'itemText', 'itemIndicator', 'description', 'empty', 'error'], variants: { size: ['sm', 'md', 'lg'], variant: ['outline', 'filled'] }, defaults: { size: 'md', variant: 'outline' } },
  switch: { targets: { description: '.rd-description', error: '.rd-error' }, slots: ['root', 'control', 'thumb', 'label', 'description', 'error'], variants: { size: ['sm', 'md', 'lg'] }, defaults: { size: 'md' } },
  dialog: { targets: { body: '.rd-dialog-body' }, slots: ['trigger', 'backdrop', 'positioner', 'content', 'title', 'description', 'body', 'closeTrigger'], variants: { size: ['sm', 'md', 'lg'] }, defaults: { size: 'md' } },
  'radio-group': { targets: { root: ':scope', items: '.rd-radio-group-items' }, slots: ['root', 'label', 'items', 'item', 'itemControl', 'itemText'], variants: { size: ['sm', 'md', 'lg'], orientation: ['horizontal', 'vertical'] }, defaults: { size: 'md', orientation: 'vertical' } },
  slider: { targets: { root: ':scope', controlWrap: '.rd-slider-control-wrap' }, slots: ['root', 'label', 'controlWrap', 'control', 'track', 'range', 'thumb'], variants: { size: ['sm', 'md', 'lg'], orientation: ['horizontal', 'vertical'] }, defaults: { size: 'md', orientation: 'horizontal' } },
  'number-input': { targets: { description: '.rd-description', error: '.rd-error' }, slots: ['root', 'label', 'control', 'decrementTrigger', 'input', 'incrementTrigger', 'description', 'error'], variants: { size: ['sm', 'md', 'lg'] }, defaults: { size: 'md' } },
  combobox: { targets: { description: '.rd-description', empty: '.rd-combobox-empty' }, slots: ['root', 'label', 'control', 'input', 'clearTrigger', 'trigger', 'positioner', 'content', 'item', 'itemText', 'itemIndicator', 'empty', 'description'], variants: { size: ['sm', 'md', 'lg'] }, defaults: { size: 'md' } },
} as const

/** Orientation is both native behavior and visual metadata, not just a style prop. */
export function resolveOrientation(recipe: 'radio-group' | 'slider', value: unknown): 'horizontal' | 'vertical' {
  return value === 'horizontal' || value === 'vertical' ? value : readyRecipeContracts[recipe].defaults.orientation
}

export type ReadyRecipe = keyof typeof readyRecipeContracts
export type RecipeSlot<R extends ReadyRecipe> = (typeof readyRecipeContracts)[R]['slots'][number]
/** Only visual settings and outer-wrapper options cross the style-adapter boundary. */
export type RecipeStyleOptions<R extends ReadyRecipe> = RecipeOptions<R> & ReadyRootOptions & {
  slotProps?: ReadySlotProps<RecipeSlot<R>>
}
export type ReadySize = (typeof readyRecipeContracts.checkbox.variants.size)[number]
type VariantValues<R extends ReadyRecipe> = (typeof readyRecipeContracts)[R]['variants']
export type RecipeOptions<R extends ReadyRecipe> = {
  [Axis in keyof VariantValues<R>]?: VariantValues<R>[Axis] extends readonly (infer Value)[] ? Value : never
}
export interface ReadyRecipeOptions { size?: ReadySize }
// Keep concrete interface keys so Vue's SFC compiler can extract runtime props.
export interface CheckboxRecipeOptions extends ReadyRecipeOptions { variant?: RecipeOptions<'checkbox'>['variant'] }
export interface SelectRecipeOptions extends ReadyRecipeOptions { variant?: RecipeOptions<'select'>['variant'] }

/** Split visual metadata from behavior; invalid untyped values fall back to defaults.
 * The compiler validates the same component contracts before emitting a recipe.
 */
export function resolveRecipeApi<R extends ReadyRecipe>(recipe: R, options: RecipeOptions<R>) {
  const contract = readyRecipeContracts[recipe]
  const values = options as Record<string, unknown>
  const defaults = contract.defaults as Record<string, string>
  const attributes: Record<string, string> = { 'data-rd-recipe': recipe }
  for (const [axis, supported] of Object.entries(contract.variants)) {
    const requested = values[axis]
    attributes['data-rd-' + axis] = typeof requested === 'string' && (supported as readonly string[]).includes(requested) ? requested : defaults[axis]
  }
  return attributes
}

export type NumberInputSlot = (typeof readyRecipeContracts)['number-input']['slots'][number]
export type ComboboxSlot = (typeof readyRecipeContracts)['combobox']['slots'][number]
export type OTPInputSlot = 'root' | 'label' | 'control' | 'input'
export type RadioGroupSlot = (typeof readyRecipeContracts)['radio-group']['slots'][number]
export type SliderSlot = (typeof readyRecipeContracts)['slider']['slots'][number]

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
