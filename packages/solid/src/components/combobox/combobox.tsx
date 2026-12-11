import { createSlotRecipe } from "../../styled-system/create-slot-recipe"
import {
  createMemo,
  createSignal,
  createUniqueId,
  For,
  onCleanup,
  Show,
} from "solid-js"
import {
  Combobox as Primitive,
  createListCollection,
} from "@destyler-kit/solid/combobox"
import { usePresenceContext } from "@destyler-kit/solid/presence"
import { useFieldContext } from "@destyler-kit/solid/field"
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

function EmptyStatus(props: {
  open: boolean
  message: string
  className?: string
}) {
  const presence = usePresenceContext()
  return (
    <Show when={presence().present}>
      <p
        role="status"
        aria-live={props.open ? "polite" : "off"}
        aria-hidden={!props.open}
        data-state={props.open ? "open" : "closed"}
        class={props.className}
      >
        {props.message}
      </p>
    </Show>
  )
}

export function Combobox(props: ComboboxProps) {
  const intent = createComboboxFocusIntent()
  onCleanup(intent.dispose)
  const [local, setLocal] = createSignal(props.defaultValue ?? "")
  const [query, setQuery] = createSignal<string | null>(null)
  const [open, setOpen] = createSignal(false)
  const [exitItems, setExitItems] = createSignal<
    readonly ComboboxOption[] | null
  >(null)
  const [highlight, setHighlight] = createSignal<string | null>(null)
  const id = createUniqueId()
  const field = useFieldContext()
  const text = createMemo(() => comboboxText(props.label, props.emptyMessage))
  const description = createMemo(() =>
    describeField(id, props.description, undefined, field?.()?.ariaDescribedby),
  )
  const options = createMemo(() => comboboxOptions(props.options))
  const selected = createMemo(() =>
    selectedCombobox(options(), props.value ?? local()),
  )
  const items = createMemo(() => filterCombobox(options(), query()))
  // Do not replace the fading list when the selected input value resets.
  const visibleItems = createMemo(() => exitItems() ?? items())
  const collection = createMemo(() => createListCollection({ items: items() }))
  const value = createMemo(() => (selected() ? [selected()!.value] : []))
  function change(keys: string[]) {
    const next = keys[0] ?? ""
    if (open()) setExitItems((previous) => previous ?? items())
    if (props.value === undefined) setLocal(next)
    setQuery(null)
    props.onValueChange?.(next)
  }
  const { ref, rootProps, slotClass } = createSlotRecipe(
    "combobox",
    props,
    "rd-component rd-combobox",
  )
  return (
    <div ref={ref} {...rootProps()}>
      <Primitive.Root
        class={slotClass("root")}
        collection={collection()}
        value={value()}
        inputValue={query() ?? selected()?.label ?? ""}
        highlightedValue={
          items().some((item) => item.value === highlight())
            ? highlight()
            : null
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
            setExitItems((previous) => previous ?? items())
            setQuery(null)
          }
          setOpen(next)
        }}
      >
        <Primitive.Label class={slotClass("label")}>
          {text().label}
        </Primitive.Label>
        <Primitive.Control class={slotClass("control")}>
          <Primitive.Context>
            {(api) => (
              <Primitive.Input
                class={slotClass("input")}
                aria-describedby={description().describedBy}
                onFocus={(event) =>
                  intent.focus(event, props.openOnFocus, api().setOpen)
                }
              />
            )}
          </Primitive.Context>
          <Primitive.ClearTrigger
            class={slotClass("clearTrigger")}
            tabIndex={0}
            on:pointerdown={(event) =>
              props.openOnFocus && intent.suppress(event)
            }
            on:click={(event) => props.openOnFocus && intent.suppress(event)}
          >
            <span aria-hidden="true">×</span>
          </Primitive.ClearTrigger>
          <Primitive.Trigger
            class={slotClass("trigger")}
            on:pointerdown={(event) =>
              props.openOnFocus && intent.suppress(event)
            }
            on:click={(event) => props.openOnFocus && intent.suppress(event)}
          >
            <span aria-hidden="true">⌄</span>
          </Primitive.Trigger>
        </Primitive.Control>
        <Primitive.Positioner class={slotClass("positioner")}>
          <Primitive.Content
            class={slotClass("content")}
            aria-label={text().label}
            inert={!open()}
            aria-hidden={!open()}
          >
            <For each={visibleItems()}>
              {(item) => (
                <Primitive.Item class={slotClass("item")} item={item}>
                  <Primitive.ItemText class={slotClass("itemText")}>
                    {item.label}
                  </Primitive.ItemText>
                  <Primitive.ItemIndicator
                    class={slotClass("itemIndicator")}
                    aria-hidden="true"
                  >
                    ✓
                  </Primitive.ItemIndicator>
                </Primitive.Item>
              )}
            </For>
          </Primitive.Content>
          <Show when={!visibleItems().length}>
            <EmptyStatus
              open={open()}
              message={text().emptyMessage}
              className={slotClass("empty", "rd-combobox-empty")}
            />
          </Show>
        </Primitive.Positioner>
      </Primitive.Root>
      <Show when={description().hasDescription}>
        <p
          id={description().descriptionId}
          class={slotClass("description", "rd-description")}
        >
          {props.description}
        </p>
      </Show>
    </div>
  )
}
