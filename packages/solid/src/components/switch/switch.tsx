import { createSlotRecipe } from "../../styled-system/create-slot-recipe"
import { createNativeControlRef } from "../../hooks/create-component-refs"
import { createEffect, createMemo, createUniqueId, Show } from "solid-js"
import { Switch as Primitive } from "@destyler-kit/solid/switch"
import { useFieldContext } from "@destyler-kit/solid/field"
import { validateAccessibleText } from "../../utils/accessible-text"
import { describeField } from "../../hooks/field-api"
import type { SwitchProps } from "./types"

export function Switch(props: SwitchProps) {
  const { element, ref, rootProps, slotClass } = createSlotRecipe(
    "switch",
    props,
  )
  createNativeControlRef("switch", () => props.inputRef, element)
  const id = createUniqueId()
  const field = useFieldContext()
  let input: HTMLInputElement | undefined
  const text = createMemo(() =>
    describeField(
      id,
      props.description,
      props.error,
      field?.()?.ariaDescribedby,
    ),
  )
  createEffect(() => input?.setCustomValidity(props.error ?? ""))
  return (
    <div ref={ref} {...rootProps()}>
      <Primitive.Root
        class={slotClass("root")}
        checked={props.checked}
        defaultChecked={props.defaultChecked}
        disabled={props.disabled}
        required={props.required}
        name={props.name}
        value={props.value}
        invalid={Boolean(props.error) || field?.()?.invalid}
        onCheckedChange={(event) => props.onCheckedChange?.(event.checked)}
      >
        <Primitive.Control class={slotClass("control")}>
          <Primitive.Thumb class={slotClass("thumb")} />
        </Primitive.Control>
        <Primitive.Label class={slotClass("label")}>
          {validateAccessibleText(props.label, "Switch", "label")}
        </Primitive.Label>
        <Primitive.HiddenInput
          ref={(element) => {
            input = element
          }}
          role="switch"
          aria-describedby={text().describedBy}
        />
      </Primitive.Root>
      <Show when={text().hasDescription}>
        <p
          id={text().descriptionId}
          class={slotClass("description", "rd-description")}
        >
          {props.description}
        </p>
      </Show>
      <Show when={props.error}>
        <p id={text().errorId} class={slotClass("error", "rd-error")}>
          {props.error}
        </p>
      </Show>
    </div>
  )
}
