import { validateAccessibleText } from "../../utils/accessible-text.js"

export function fieldText(
  id: string,
  label: string,
  description?: string,
  error?: string,
) {
  const ids = { helperText: `${id}-help`, errorText: `${id}-error` }
  description = description?.trim() ? description : undefined
  error = error?.trim() ? error : undefined
  return {
    label: validateAccessibleText(label, "Field", "label"),
    ids,
    description,
    error,
    describedBy:
      [description && ids.helperText, error && ids.errorText]
        .filter(Boolean)
        .join(" ") || undefined,
  }
}
