import { createSlotRecipe } from "../../styled-system/create-slot-recipe"
import { createEffect, createMemo, createUniqueId, Show } from "solid-js"
import { NumberInput as Primitive } from "@destyler-kit/solid/number-input"
import { useFieldContext } from "@destyler-kit/solid/field"
import { numberInputOptions } from "./model"
import type { NumberInputProps } from "./types"
import { describeField } from "../../hooks/field-api"

export function NumberInput(props: NumberInputProps) {
  const id = createUniqueId()
  const field = useFieldContext()
  let input: HTMLInputElement | undefined
  const options = createMemo(() => numberInputOptions(props))
  const text = createMemo(() =>
    describeField(
      id,
      props.description,
      props.error,
      field?.()?.ariaDescribedby,
    ),
  )
  createEffect(() => input?.setCustomValidity(props.error ?? ""))
  const { ref, rootProps, slotClass } = createSlotRecipe("number-input", props)
  return (
    <div ref={ref} {...rootProps()}>
      <Primitive.Root
        class={slotClass("root")}
        {...options()}
        name={props.name}
        form={props.form}
        value={props.value}
        defaultValue={props.defaultValue}
        disabled={props.disabled}
        required={props.required}
        readOnly={props.readOnly}
        invalid={Boolean(props.error) || field?.()?.invalid}
        onValueChange={(event) => props.onValueChange?.(event.value)}
      >
        <Primitive.Label class={slotClass("label")}>
          {props.label}
        </Primitive.Label>
        <Primitive.Control class={slotClass("control")}>
          <Primitive.DecrementTrigger class={slotClass("decrementTrigger")}>
            <span aria-hidden="true">−</span>
          </Primitive.DecrementTrigger>
          <Primitive.Input
            class={slotClass("input")}
            ref={(element) => {
              input = element
            }}
            aria-describedby={text().describedBy}
          />
          <Primitive.IncrementTrigger class={slotClass("incrementTrigger")}>
            <span aria-hidden="true">+</span>
          </Primitive.IncrementTrigger>
        </Primitive.Control>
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
