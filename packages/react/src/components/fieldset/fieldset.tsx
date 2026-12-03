import {
  resolveSlotClass,
  resolveRecipeApi,
} from "../../styled-system/recipe-contract"
import { useId, type ReactNode } from "react"
import { Fieldset as Primitive } from "@destyler-kit/react"
import { validateAccessibleText } from "../../utils/accessible-text"
import type { FieldsetProps } from "./types"

export function Fieldset({
  legend,
  description,
  disabled,
  children,
  slotProps,
  size,
}: FieldsetProps & { children?: ReactNode }) {
  const descriptionId = useId()
  return (
    <Primitive.Root
      {...resolveRecipeApi("fieldset", { size })}
      className={resolveSlotClass(slotProps, "root", "rd-component")}
      disabled={disabled}
      aria-describedby={description?.trim() ? descriptionId : undefined}
    >
      <Primitive.Legend className={resolveSlotClass(slotProps, "legend")}>
        {validateAccessibleText(legend, "Fieldset", "legend")}
      </Primitive.Legend>
      {description?.trim() && (
        <p
          id={descriptionId}
          className={resolveSlotClass(
            slotProps,
            "description",
            "rd-description",
          )}
        >
          {description}
        </p>
      )}
      {children}
    </Primitive.Root>
  )
}
