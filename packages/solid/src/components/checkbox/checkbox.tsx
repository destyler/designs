import { resolveFieldApi } from "../../../../shared/component-api"
import { validateAccessibleText } from "../../../../shared/accessible-text"
import type { CheckboxProps } from "../../../../shared/types"
import {
  createSignal,
  createUniqueId,
  createMemo,
  createEffect,
} from "solid-js"
import { Checkbox as Primitive, useFieldContext } from "@destyler-kit/solid"
import { createSlotRecipe } from "../../styled-system/create-slot-recipe"
import { createNativeControlRef } from "../../hooks/create-component-refs"

export function Checkbox(props: CheckboxProps) {
  const label = createMemo(() =>
    validateAccessibleText(props.label, "Checkbox", "label"),
  )
  const [local, setLocal] = createSignal(props.defaultChecked ?? false)
  const errorId = createUniqueId()
  const descriptionId = `${errorId}-description`
  const field = useFieldContext()
  const { element, ref, rootProps, slotClass } = createSlotRecipe(
    "checkbox",
    props,
  )
  createNativeControlRef("checkbox", () => props.inputRef, element)
  const api = createMemo(() =>
    resolveFieldApi(
      props,
      { description: descriptionId, error: errorId },
      field?.(),
    ),
  )
  const describedBy = () => api().accessibility.describedBy
  createEffect(() => {
    const error = props.error ?? ""
    element()?.querySelector("input")?.setCustomValidity(error)
  })
  return (
    <div ref={ref} {...rootProps()}>
      <Primitive.Root
        class={slotClass("root")}
        required={props.required}
        invalid={api().behavior.invalid}
        name={props.name}
        disabled={props.disabled}
        checked={props.checked ?? local()}
        onCheckedChange={(d) => {
          const value = d.checked === true
          setLocal(value)
          props.onCheckedChange?.(value)
        }}
      >
        <Primitive.Control
          class={slotClass("control")}
          aria-describedby={describedBy()}
        >
          <Primitive.Indicator class={slotClass("indicator")}>
            <span aria-hidden="true">✓</span>
          </Primitive.Indicator>
        </Primitive.Control>
        <Primitive.Label class={slotClass("label")}>{label()}</Primitive.Label>
        <Primitive.HiddenInput aria-describedby={describedBy()} />
      </Primitive.Root>
      {api().text.hasDescription && (
        <p
          id={descriptionId}
          class={slotClass("description", "rd-description")}
        >
          {props.description}
        </p>
      )}
      {props.error && (
        <span id={errorId} class={slotClass("error", "rd-error")}>
          {props.error}
        </span>
      )}
    </div>
  )
}
