import {
  resolveSlotClass,
  resolveRecipeApi,
} from "../../styled-system/recipe-contract"
import { Separator as Primitive } from "@destyler-kit/solid/separator"
import type { SeparatorProps } from "./types"

export function Separator(props: SeparatorProps) {
  return (
    <Primitive.Root
      {...resolveRecipeApi("separator", props)}
      class={resolveSlotClass(props.slotProps, "root", "rd-component")}
      orientation={props.orientation ?? "horizontal"}
    />
  )
}
