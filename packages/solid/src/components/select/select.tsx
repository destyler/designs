import { resolveFieldApi } from "../../hooks/field-api"
import {
  resolveSingleSelection,
  toSingleSelection,
  validateSelectOptions,
} from "./model"
import { validateAccessibleText } from "../../utils/accessible-text"
import type { SelectProps } from "./types"
import { HiddenSelect } from "./hidden-select"

import {
  createSignal,
  createUniqueId,
  createMemo,
  createEffect,
} from "solid-js"
import {
  Select as Primitive,
  useFieldContext,
  usePresenceContext,
  createListCollection,
} from "@destyler-kit/solid"
import { createSlotRecipe } from "../../styled-system/create-slot-recipe"
import { createNativeControlRef } from "../../hooks/create-component-refs"

// Keep the described-by node mounted, but never model it as a listbox option.
function EmptyMessage(props: { id: string; class?: string; message: string }) {
  const presence = usePresenceContext()
  return (
    <p
      id={props.id}
      class={props.class}
      hidden={presence().presenceProps.hidden}
      aria-hidden="true"
    >
      {props.message}
    </p>
  )
}

export function Select(props: SelectProps) {
  const emptyMessage = createMemo(() =>
    validateAccessibleText(
      props.emptyMessage ?? "No options available",
      "Select",
      "emptyMessage",
    ),
  )
  const emptyId = createUniqueId()
  const label = createMemo(() =>
    validateAccessibleText(props.label, "Select", "label"),
  )
  const [local, setLocal] = createSignal(props.defaultValue ?? "")
  const requested = () => props.value ?? local()
  // Keep the primitive requested value as its reset baseline; normalize only the native control.
  const selection = createMemo(() =>
    resolveSingleSelection(requested(), props.options),
  )
  const value = () => selection().visibleValue
  const { element, ref, rootProps, slotClass } = createSlotRecipe(
    "select",
    props,
  )
  createNativeControlRef("select", () => props.triggerRef, element)
  const errorId = createUniqueId()
  const descriptionId = `${errorId}-description`
  const field = useFieldContext()
  const api = createMemo(() =>
    resolveFieldApi(
      props,
      { description: descriptionId, error: errorId, empty: emptyId },
      field?.(),
      props.options.length === 0,
    ),
  )
  const describedBy = () => api().accessibility.describedBy
  createEffect(() => {
    const error = props.error ?? ""
    element()?.querySelector("select")?.setCustomValidity(error)
  })
  const sync = () => {
    const input = element()?.querySelector("select")
    if (input?.isConnected) {
      for (const option of input.options)
        option.toggleAttribute("selected", option.value === value())
      input.value = value()
    }
  }
  createEffect(() => {
    value()
    props.options.map((option) => option.value)
    queueMicrotask(sync)
  })
  const collection = createMemo(() =>
    createListCollection({ items: validateSelectOptions(props.options) }),
  )
  return (
    <div ref={ref} {...rootProps()}>
      <Primitive.Root
        class={slotClass("root")}
        required={props.required}
        invalid={api().behavior.invalid}
        name={props.name}
        disabled={props.disabled}
        collection={collection()}
        positioning={{ gutter: 4 }}
        value={selection().primitiveValue}
        onValueChange={(d) => {
          const next = toSingleSelection(d.value)
          setLocal(next)
          props.onValueChange?.(next)
          queueMicrotask(sync)
        }}
      >
        <Primitive.Label class={slotClass("label")}>{label()}</Primitive.Label>
        <Primitive.Control class={slotClass("control")}>
          <Primitive.Trigger
            class={slotClass("trigger")}
            data-placeholder-shown={value() ? undefined : ""}
            aria-required={api().accessibility.required || undefined}
            aria-describedby={describedBy()}
          >
            <Primitive.ValueText
              class={slotClass("valueText")}
              placeholder={props.placeholder ?? "Choose an option"}
            />
            <Primitive.Indicator class={slotClass("indicator")}>
              <span aria-hidden="true">⌄</span>
            </Primitive.Indicator>
          </Primitive.Trigger>
        </Primitive.Control>
        {api().text.hasDescription && (
          <p
            id={descriptionId}
            class={slotClass("description", "rd-description")}
          >
            {props.description}
          </p>
        )}
        <Primitive.Positioner class={slotClass("positioner")}>
          <Primitive.Content
            class={slotClass("content")}
            aria-describedby={props.options.length === 0 ? emptyId : undefined}
          >
            {props.options.map((option) => (
              <Primitive.Item class={slotClass("item")} item={option}>
                <Primitive.ItemText class={slotClass("itemText")}>
                  {option.label}
                </Primitive.ItemText>
                <Primitive.ItemIndicator class={slotClass("itemIndicator")}>
                  <span aria-hidden="true">✓</span>
                </Primitive.ItemIndicator>
              </Primitive.Item>
            ))}
          </Primitive.Content>
          {props.options.length === 0 && (
            <EmptyMessage
              id={emptyId}
              class={slotClass("empty", "rd-empty")}
              message={emptyMessage()}
            />
          )}
        </Primitive.Positioner>
        <HiddenSelect
          descriptionId={api().text.hasDescription ? descriptionId : undefined}
          emptyId={props.options.length === 0 ? emptyId : undefined}
          errorId={props.error ? errorId : undefined}
          invalid={api().behavior.invalid}
        />
      </Primitive.Root>
      {props.error && (
        <span id={errorId} class={slotClass("error", "rd-error")}>
          {props.error}
        </span>
      )}
    </div>
  )
}
