import * as Parts from "./namespace"
import {
  NumberInputRecipeProvider,
  NumberInputRootSlot,
  useNumberInputRecipeProps,
} from "./slots"
import { useSlotRecipe } from "../../styled-system/use-slot-recipe"
import { useEffect, useId, useRef } from "react"
import { useFieldContext } from "@destyler-kit/react"
import { numberInputOptions } from "./model"
import type { NumberInputProps } from "./types"
import { describeField } from "../../hooks/field-api"

export function NumberInput({
  label,
  min,
  max,
  step,
  spinOnPress,
  spinDelay,
  spinInterval,
  stopSpinOnPointerLeave,
  description,
  error,
  onValueChange,
  rootProps,
  rootRef,
  slotProps,
  size,
  name,
  form,
  value,
  defaultValue,
  disabled,
  required,
  readOnly,
}: NumberInputProps) {
  const input = useRef<HTMLInputElement>(null)
  const id = useId()
  const field = useFieldContext()
  const text = describeField(id, description, error, field?.ariaDescribedby)
  useEffect(() => {
    input.current?.setCustomValidity(error ?? "")
  }, [error])
  const recipeProps = useNumberInputRecipeProps({
    rootProps,
    rootRef,
    slotProps,
    size,
  })
  const { element: wrapper, rootProps: wrapperProps } = useSlotRecipe(
    "number-input",
    { rootProps, rootRef, slotProps, size },
  )
  return (
    <NumberInputRecipeProvider
      options={{ rootProps, rootRef, slotProps, size }}
    >
      <div ref={wrapper} {...wrapperProps}>
        <NumberInputRootSlot
          {...numberInputOptions({ label, min, max, step, spinOnPress, spinDelay, spinInterval, stopSpinOnPointerLeave })}
          name={name}
          form={form}
          value={value}
          defaultValue={defaultValue}
          disabled={disabled}
          required={required}
          readOnly={readOnly}
          invalid={Boolean(error) || field?.invalid}
          onValueChange={(event) => onValueChange?.(event.value)}
        >
          <Parts.Label>{label}</Parts.Label>
          <Parts.Control>
            <Parts.DecrementTrigger>
              <span aria-hidden="true">−</span>
            </Parts.DecrementTrigger>
            <Parts.Input ref={input} aria-describedby={text.describedBy} />
            <Parts.IncrementTrigger>
              <span aria-hidden="true">+</span>
            </Parts.IncrementTrigger>
          </Parts.Control>
        </NumberInputRootSlot>
        {text.hasDescription && (
          <Parts.Description id={text.descriptionId}>
            {description}
          </Parts.Description>
        )}
        {error && <Parts.Error id={text.errorId}>{error}</Parts.Error>}
      </div>
    </NumberInputRecipeProvider>
  )
}
