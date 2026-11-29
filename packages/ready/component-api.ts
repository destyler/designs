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
