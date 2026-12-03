/** Pure field state and accessibility metadata resolution. */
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
export function mergeDescriptionIds(
  ...values: (string | undefined | false)[]
): string | undefined {
  return (
    [
      ...new Set(values.filter(Boolean).join(" ").split(/\s+/).filter(Boolean)),
    ].join(" ") || undefined
  )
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
    behavior: {
      name: props.name,
      disabled: props.disabled,
      required: props.required,
      invalid,
    },
    accessibility: {
      describedBy,
      required: props.required ?? context?.required,
    },
    text: {
      hasDescription,
      descriptionId: ids.description,
      errorId: ids.error,
      emptyId: ids.empty,
    },
  }
}

export function describeField(
  id: string,
  description?: string,
  error?: string,
  inherited?: string,
) {
  const descriptionId = `${id}-description`
  const errorId = `${id}-error`
  const field = resolveFieldApi(
    { description, error },
    { description: descriptionId, error: errorId },
    { ariaDescribedby: inherited },
  )
  return {
    hasDescription: field.text.hasDescription,
    descriptionId,
    errorId,
    describedBy: field.accessibility.describedBy,
  }
}
