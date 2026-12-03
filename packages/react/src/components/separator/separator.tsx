import {
  resolveSlotClass,
  resolveRecipeApi,
} from "../../styled-system/recipe-contract"
import { Separator as Primitive } from "@destyler-kit/react"
import type { SeparatorProps } from "./types"

export function Separator({
  orientation = "horizontal",
  slotProps,
}: SeparatorProps) {
  return (
    <Primitive.Root
      {...resolveRecipeApi("separator", { orientation })}
      className={resolveSlotClass(slotProps, "root", "rd-component")}
      orientation={orientation}
    />
  )
}
