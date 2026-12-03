import { useSlotRecipe } from "../../styled-system/use-slot-recipe"
import { useId, useMemo, useState } from "react"
import {
  Combobox as Primitive,
  createListCollection,
  useFieldContext,
} from "@destyler-kit/react"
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

export function Combobox(props: ComboboxProps) {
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
  const {
    element: wrapper,
    rootProps,
    slotClass,
  } = useSlotRecipe("combobox", props, "rd-component rd-combobox")
  return (
    <div ref={wrapper} {...rootProps}>
      <Primitive.Root
        className={slotClass("root")}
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
        <Primitive.Label className={slotClass("label")}>
          {label}
        </Primitive.Label>
        <Primitive.Control className={slotClass("control")}>
          <Primitive.Input
            className={slotClass("input")}
            aria-describedby={description.describedBy}
          />
          <Primitive.ClearTrigger
            className={slotClass("clearTrigger")}
            tabIndex={0}
          >
            <span aria-hidden="true">×</span>
          </Primitive.ClearTrigger>
          <Primitive.Trigger className={slotClass("trigger")}>
            <span aria-hidden="true">⌄</span>
          </Primitive.Trigger>
        </Primitive.Control>
        <Primitive.Positioner className={slotClass("positioner")}>
          <Primitive.Content
            className={slotClass("content")}
            aria-label={label}
          >
            {items.map((item) => (
              <Primitive.Item
                className={slotClass("item")}
                key={item.value}
                item={item}
              >
                <Primitive.ItemText className={slotClass("itemText")}>
                  {item.label}
                </Primitive.ItemText>
                <Primitive.ItemIndicator
                  className={slotClass("itemIndicator")}
                  aria-hidden="true"
                >
                  ✓
                </Primitive.ItemIndicator>
              </Primitive.Item>
            ))}
          </Primitive.Content>
          {open && !items.length && (
            <p
              role="status"
              aria-live="polite"
              className={slotClass("empty", "rd-combobox-empty")}
            >
              {emptyMessage}
            </p>
          )}
        </Primitive.Positioner>
      </Primitive.Root>
      {description.hasDescription && (
        <p
          id={description.descriptionId}
          className={slotClass("description", "rd-description")}
        >
          {props.description}
        </p>
      )}
    </div>
  )
}
