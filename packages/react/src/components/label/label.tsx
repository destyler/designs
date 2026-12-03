import {
  resolveSlotClass,
  resolveRecipeApi,
} from "../../styled-system/recipe-contract"
import type { ReactNode } from "react"
import { Label as Primitive } from "@destyler-kit/react"
import type { LabelProps } from "./types"

export function Label({
  htmlFor,
  children,
  slotProps,
  size,
}: Pick<LabelProps, "slotProps" | "size"> & {
  htmlFor: LabelProps["for"]
  children?: ReactNode
}) {
  return (
    <Primitive.Root
      {...resolveRecipeApi("label", { size })}
      className={resolveSlotClass(slotProps, "root", "rd-component")}
      htmlFor={htmlFor}
    >
      {children}
    </Primitive.Root>
  )
}
