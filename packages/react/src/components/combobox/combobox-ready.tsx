import * as Parts from "./namespace"
import {
  ComboboxRecipeProvider,
  ComboboxRootSlot,
  useComboboxRecipeProps,
} from "./combobox"
import { useSlotRecipe } from "../../styled-system/use-slot-recipe"
import { useId, useMemo, useState } from "react"
import { createListCollection, useFieldContext } from "@destyler-kit/react"
import {
  comboboxOptions,
  comboboxPosition,
  comboboxText,
  comboboxTranslations,
  filterCombobox,
  selectedCombobox,
  type ComboboxProps,
} from "../../../../shared/Combobox"
import { describeField } from "../../../../shared/switch-description"

export function ComboboxReady(props: ComboboxProps) {
  const [local, setLocal] = useState(props.defaultValue ?? "")
  const [query, setQuery] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [highlight, setHighlight] = useState<string | null>(null)
  const id = useId()
  const field = useFieldContext()
  const { label, emptyMessage } = comboboxText(props.label, props.emptyMessage)
  const description = describeField(
    id,
    props.description,
    undefined,
    field?.ariaDescribedby,
  )
  const options = comboboxOptions(props.options)
  const selected = selectedCombobox(options, props.value ?? local)
  const items = useMemo(() => filterCombobox(options, query), [options, query])
  const collection = useMemo(() => createListCollection({ items }), [items])
  const value = useMemo(
    () => (selected ? [selected.value] : []),
    [selected?.value],
  )
  function change(keys: string[]) {
    const next = keys[0] ?? ""
    if (props.value === undefined) setLocal(next)
    setQuery(null)
    props.onValueChange?.(next)
  }
  const recipeProps = useComboboxRecipeProps(props)
  const { element: wrapper, rootProps } = useSlotRecipe(
    "combobox",
    props,
    "rd-component rd-combobox",
  )
  return (
    <ComboboxRecipeProvider options={recipeProps}>
      <div ref={wrapper} {...rootProps}>
        <ComboboxRootSlot
          collection={collection}
          value={value}
          inputValue={query ?? selected?.label ?? ""}
          highlightedValue={
            items.some((item) => item.value === highlight) ? highlight : null
          }
          onHighlightChange={({ highlightedValue }) =>
            setHighlight(highlightedValue)
          }
          disabled={props.disabled}
          placeholder={props.placeholder}
          selectionBehavior="preserve"
          positioning={comboboxPosition}
          translations={comboboxTranslations}
          onInputValueChange={(details) => setQuery(details.inputValue)}
          onValueChange={(details) => change(details.value)}
          onOpenChange={({ open: next }) => {
            setOpen(next)
            if (!next) setQuery(null)
          }}
        >
          <Parts.Label>{label}</Parts.Label>
          <Parts.Control>
            <Parts.Input aria-describedby={description.describedBy} />
            <Parts.ClearTrigger tabIndex={0}>
              <span aria-hidden="true">×</span>
            </Parts.ClearTrigger>
            <Parts.Trigger>
              <span aria-hidden="true">⌄</span>
            </Parts.Trigger>
          </Parts.Control>
          <Parts.Positioner>
            <Parts.Content aria-label={label}>
              {items.map((item) => (
                <Parts.Item key={item.value} item={item}>
                  <Parts.ItemText>{item.label}</Parts.ItemText>
                  <Parts.ItemIndicator aria-hidden="true">
                    ✓
                  </Parts.ItemIndicator>
                </Parts.Item>
              ))}
            </Parts.Content>
            {open && !items.length && (
              <Parts.Empty role="status" aria-live="polite">
                {emptyMessage}
              </Parts.Empty>
            )}
          </Parts.Positioner>
        </ComboboxRootSlot>
        {description.hasDescription && (
          <Parts.Description id={description.descriptionId}>
            {props.description}
          </Parts.Description>
        )}
      </div>
    </ComboboxRecipeProvider>
  )
}
