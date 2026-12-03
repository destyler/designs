import {
  resolveSlotClass,
  resolveRecipeApi,
} from "../../styled-system/recipe-contract"
import type { JSX } from "solid-js"
import { Label as Primitive } from "@destyler-kit/solid/label"
import type { LabelProps } from "./types"

export function Label(props: LabelProps & { children?: JSX.Element }) {
  return (
    <Primitive.Root
      {...resolveRecipeApi("label", props)}
      class={resolveSlotClass(props.slotProps, "root", "rd-component")}
      for={props.for}
    >
      {props.children}
    </Primitive.Root>
  )
}
