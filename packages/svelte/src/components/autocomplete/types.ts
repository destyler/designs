import type { RecipeStyleOptions } from "../../styled-system/recipe-contract.js"

export interface AutocompleteSuggestion {
  /** Value committed to the input when this suggestion is selected. */
  value: string
  label?: string
  disabled?: boolean
}

export interface AutocompleteProps extends RecipeStyleOptions<"autocomplete"> {
  label: string
  description?: string
  placeholder?: string
  name?: string
  required?: boolean
  disabled?: boolean
  readOnly?: boolean
  value?: string
  defaultValue?: string
  /** Called for typed free text and selected suggestions. */
  onValueChange?: (value: string) => void
  onSelect?: (suggestion: AutocompleteSuggestion) => void
  /** Use the signal to cancel work whenever the query stops being relevant. */
  getSuggestions: (
    query: string,
    signal: AbortSignal,
  ) =>
    | readonly AutocompleteSuggestion[]
    | Promise<readonly AutocompleteSuggestion[]>
  /** Defaults to true, as in Element Plus. */
  openOnFocus?: boolean
  /** Defaults to 300ms. */
  debounce?: number
  /** By default an empty result closes the list, as in Element Plus. */
  emptyMessage?: string
  loadingMessage?: string
  errorMessage?: string
}
