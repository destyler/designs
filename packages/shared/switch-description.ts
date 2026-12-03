import { resolveFieldApi } from './component-api.js'
export function describeField(id: string, description?: string, error?: string, inherited?: string) {
  const descriptionId = `${id}-description`
  const errorId = `${id}-error`
  const field = resolveFieldApi({description, error}, {description: descriptionId, error: errorId}, {ariaDescribedby: inherited})
  return { hasDescription: field.text.hasDescription, descriptionId, errorId, describedBy: field.accessibility.describedBy }
}
