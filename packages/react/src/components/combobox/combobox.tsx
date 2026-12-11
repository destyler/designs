import * as Parts from "./namespace"
import {
  ComboboxRecipeProvider,
  ComboboxRootSlot,
  useComboboxRecipeProps,
} from "./slots"
import { useSlotRecipe } from "../../styled-system/use-slot-recipe"
import { useEffect, useId, useMemo, useState } from "react"
import {
  createListCollection,
  useFieldContext,
  usePresenceContext,
} from "@destyler-kit/react"
import {
  comboboxOptions,
  comboboxPosition,
  comboboxText,
  comboboxTranslations,
  createComboboxFocusIntent,
  filterCombobox,
  selectedCombobox,
} from "./model"
import type { ComboboxOption, ComboboxProps } from "./types"
import { describeField } from "../../hooks/field-api"

function EmptyStatus({ open, message }: { open: boolean; message: string }) {
  const presence = usePresenceContext()
  return presence.present ? (
    <Parts.Empty
      role="status"
      aria-live={open ? "polite" : "off"}
      aria-hidden={!open}
      data-state={open ? "open" : "closed"}
    >
      {message}
    </Parts.Empty>
  ) : null
}

export function Combobox(props: ComboboxProps) {
  const [intent] = useState(createComboboxFocusIntent)
  useEffect(() => intent.dispose, [intent])
  const [local, setLocal] = useState(props.defaultValue ?? "")
  const [query, setQuery] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [exitItems, setExitItems] = useState<readonly ComboboxOption[] | null>(
    null,
  )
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
  // The input may reset before Kit's presence exit completes. Freeze the
  // visible list separately; the real collection stays current for reopening.
  const visibleItems = exitItems ?? items
  const collection = useMemo(() => createListCollection({ items }), [items])
  const value = useMemo(
    () => (selected ? [selected.value] : []),
    [selected?.value],
  )
  function change(keys: string[]) {
    const next = keys[0] ?? ""
    if (open) setExitItems((previous) => previous ?? items)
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
          readOnly={props.readOnly}
          openOnClick={props.openOnFocus}
          placeholder={props.placeholder}
          selectionBehavior="preserve"
          positioning={comboboxPosition}
          translations={comboboxTranslations}
          onInputValueChange={(details) => setQuery(details.inputValue)}
          onValueChange={(details) => change(details.value)}
          onOpenChange={({ open: next }) => {
            if (next) setExitItems(null)
            else {
              setExitItems((previous) => previous ?? items)
              setQuery(null)
            }
            setOpen(next)
          }}
        >
          <Parts.Label>{label}</Parts.Label>
          <Parts.Control>
            <Parts.Context>
              {(api) => (
                <Parts.Input
                  aria-describedby={description.describedBy}
                  onFocus={(event) =>
                    intent.focus(event, props.openOnFocus, api.setOpen)
                  }
                />
              )}
            </Parts.Context>
            <Parts.ClearTrigger
              tabIndex={0}
              onPointerDownCapture={(event) =>
                props.openOnFocus && intent.suppress(event)
              }
              onClickCapture={(event) =>
                props.openOnFocus && intent.suppress(event)
              }
            >
              <span aria-hidden="true">×</span>
            </Parts.ClearTrigger>
            <Parts.Trigger
              onPointerDownCapture={(event) =>
                props.openOnFocus && intent.suppress(event)
              }
              onClickCapture={(event) =>
                props.openOnFocus && intent.suppress(event)
              }
            >
              <span aria-hidden="true">⌄</span>
            </Parts.Trigger>
          </Parts.Control>
          <Parts.Positioner>
            <Parts.Content aria-label={label} inert={!open} aria-hidden={!open}>
              {visibleItems.map((item) => (
                <Parts.Item key={item.value} item={item}>
                  <Parts.ItemText>{item.label}</Parts.ItemText>
                  <Parts.ItemIndicator aria-hidden="true">
                    ✓
                  </Parts.ItemIndicator>
                </Parts.Item>
              ))}
            </Parts.Content>
            {!visibleItems.length && (
              <EmptyStatus open={open} message={emptyMessage} />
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
