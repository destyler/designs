import {
  resolveSlotClass,
  resolveRecipeApi,
} from "../../styled-system/recipe-contract"
import { AspectRatio as Primitive } from "@destyler-kit/react"
import type { ReactNode } from "react"
import { validateAspectRatio } from "./model"
import type { AspectRatioProps } from "./types"

export function AspectRatio({
  ratio,
  children,
  slotProps,
}: AspectRatioProps & { children?: ReactNode }) {
  return (
    <Primitive.Root
      {...resolveRecipeApi("aspect-ratio", {})}
      className={resolveSlotClass(slotProps, "root", "rd-component")}
      ratio={validateAspectRatio(ratio)}
    >
      <Primitive.Content className={resolveSlotClass(slotProps, "content")}>
        {children}
      </Primitive.Content>
    </Primitive.Root>
  )
}
