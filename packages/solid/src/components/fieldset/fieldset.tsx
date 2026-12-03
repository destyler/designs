import {
  resolveSlotClass,
  resolveRecipeApi,
} from "../../styled-system/recipe-contract"
import { createUniqueId, Show, type JSX } from "solid-js"
import { Fieldset as Primitive } from "@destyler-kit/solid/fieldset"
import { validateAccessibleText } from "../../utils/accessible-text"
import type { FieldsetProps } from "./types"

export function Fieldset(props: FieldsetProps & { children?: JSX.Element }) {
  const descriptionId = createUniqueId()
  return (
    <Primitive.Root
      {...resolveRecipeApi("fieldset", props)}
      class={resolveSlotClass(props.slotProps, "root", "rd-component")}
      disabled={props.disabled}
      aria-describedby={props.description?.trim() ? descriptionId : undefined}
    >
      <Primitive.Legend class={resolveSlotClass(props.slotProps, "legend")}>
        {validateAccessibleText(props.legend, "Fieldset", "legend")}
      </Primitive.Legend>
      <Show when={props.description?.trim()}>
        <p
          id={descriptionId}
          class={resolveSlotClass(
            props.slotProps,
            "description",
            "rd-description",
          )}
        >
          {props.description}
        </p>
      </Show>
      {props.children}
    </Primitive.Root>
  )
}
