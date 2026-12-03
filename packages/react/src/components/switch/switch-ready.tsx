import * as Parts from "./namespace"
import {
  SwitchRecipeProvider,
  SwitchRootSlot,
  useSwitchRecipeProps,
} from "./switch"
import { useSlotRecipe } from "../../styled-system/use-slot-recipe"
import { useNativeControlRef } from "../../hooks/use-component-refs"
import { useEffect, useId, useRef } from "react"
import { useFieldContext } from "@destyler-kit/react"
import { validateAccessibleText } from "../../../../shared/accessible-text"
import { describeField } from "../../../../shared/switch-description"
import type { SwitchProps } from "../../../../shared/types"

export function SwitchReady({
  label,
  description,
  error,
  checked,
  defaultChecked,
  disabled,
  required,
  name,
  value,
  onCheckedChange,
  rootProps,
  rootRef,
  inputRef,
  slotProps,
  size,
}: SwitchProps) {
  const recipeProps = useSwitchRecipeProps({
    rootProps,
    rootRef,
    slotProps,
    size,
  })
  const { element: container, rootProps: wrapperProps } = useSlotRecipe(
    "switch",
    { rootProps, rootRef, slotProps, size },
  )
  useNativeControlRef("switch", inputRef, container)
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const field = useFieldContext()
  const { hasDescription, descriptionId, errorId, describedBy } = describeField(
    id,
    description,
    error,
    field?.ariaDescribedby,
  )
  useEffect(() => {
    input.current?.setCustomValidity(error ?? "")
  }, [error])
  return (
    <SwitchRecipeProvider options={recipeProps}>
      <div ref={container} {...wrapperProps}>
        <SwitchRootSlot
          checked={checked}
          defaultChecked={defaultChecked}
          disabled={disabled}
          required={required}
          name={name}
          value={value}
          invalid={Boolean(error) || field?.invalid}
          onCheckedChange={(event) => onCheckedChange?.(event.checked)}
        >
          <Parts.Control>
            <Parts.Thumb />
          </Parts.Control>
          <Parts.Label>
            {validateAccessibleText(label, "Switch", "label")}
          </Parts.Label>
          <Parts.HiddenInput
            ref={input}
            role="switch"
            aria-describedby={describedBy}
          />
        </SwitchRootSlot>
        {hasDescription && (
          <Parts.Description id={descriptionId}>
            {description}
          </Parts.Description>
        )}
        {error && <Parts.Error id={errorId}>{error}</Parts.Error>}
      </div>
    </SwitchRecipeProvider>
  )
}
