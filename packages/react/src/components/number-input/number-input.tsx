import { useSlotRecipe } from "../../styled-system/use-slot-recipe"
import { useEffect, useId, useRef } from "react"
import { NumberInput as Primitive, useFieldContext } from "@destyler-kit/react"
import {
  numberInputOptions,
  type NumberInputProps,
} from "../../../../shared/NumberInput"
import { describeField } from "../../../../shared/switch-description"

export function NumberInput({
  label,
  min,
  max,
  step,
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
  const {
    element: wrapper,
    rootProps: wrapperProps,
    slotClass,
  } = useSlotRecipe("number-input", { rootProps, rootRef, slotProps, size })
  return (
    <div ref={wrapper} {...wrapperProps}>
      <Primitive.Root
        className={slotClass("root")}
        {...numberInputOptions({ label, min, max, step })}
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
        <Primitive.Label className={slotClass("label")}>
          {label}
        </Primitive.Label>
        <Primitive.Control className={slotClass("control")}>
          <Primitive.DecrementTrigger className={slotClass("decrementTrigger")}>
            <span aria-hidden="true">−</span>
          </Primitive.DecrementTrigger>
          <Primitive.Input
            className={slotClass("input")}
            ref={input}
            aria-describedby={text.describedBy}
          />
          <Primitive.IncrementTrigger className={slotClass("incrementTrigger")}>
            <span aria-hidden="true">+</span>
          </Primitive.IncrementTrigger>
        </Primitive.Control>
      </Primitive.Root>
      {text.hasDescription && (
        <p
          id={text.descriptionId}
          className={slotClass("description", "rd-description")}
        >
          {description}
        </p>
      )}
      {error && (
        <p id={text.errorId} className={slotClass("error", "rd-error")}>
          {error}
        </p>
      )}
    </div>
  )
}
