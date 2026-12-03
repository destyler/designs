import { createRecipeStyles } from "../../styled-system/create-slot-recipe"
import { resolveOrientation } from "../../styled-system/recipe-contract"
import { createMemo, createUniqueId, For } from "solid-js"
import { Radio as Primitive } from "@destyler-kit/solid/radio"
import {
  radioItemIds,
  validateRadioGroup,
  type RadioGroupProps,
} from "../../../../shared/RadioGroup"

export function RadioGroup(props: RadioGroupProps) {
  const ids = radioItemIds(createUniqueId())
  const options = createMemo(() => validateRadioGroup(props.label, props.items))
  const { attributes, slotClass } = createRecipeStyles("radio-group", props)
  return (
    <Primitive.Root
      class={slotClass("root", "rd-component rd-radio-group")}
      {...attributes()}
      ids={ids}
      value={props.value}
      defaultValue={props.defaultValue}
      disabled={props.disabled}
      name={props.name}
      orientation={resolveOrientation("radio-group", props.orientation)}
      aria-required={props.required || undefined}
      aria-disabled={props.disabled || undefined}
      onValueChange={(event) => props.onValueChange?.(event.value)}
    >
      <Primitive.Label class={slotClass("label")}>
        {props.label}
      </Primitive.Label>
      <div class={slotClass("items", "rd-radio-group-items")}>
        <For each={options()}>
          {(item) => (
            <Primitive.Item
              class={slotClass("item")}
              value={item.value}
              disabled={item.disabled}
            >
              <Primitive.ItemControl class={slotClass("itemControl")} />
              <Primitive.ItemText class={slotClass("itemText")}>
                {item.label}
              </Primitive.ItemText>
              <Primitive.ItemHiddenInput required={props.required} />
            </Primitive.Item>
          )}
        </For>
      </div>
    </Primitive.Root>
  )
}
