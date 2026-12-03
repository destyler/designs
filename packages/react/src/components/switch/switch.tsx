import { useSlotRecipe } from "../../styled-system/use-slot-recipe"
import { useNativeControlRef } from "../../hooks/use-component-refs"
import { useEffect, useId, useRef } from "react"
import { Switch as Primitive, useFieldContext } from "@destyler-kit/react"
import { validateAccessibleText } from "../../../../shared/accessible-text"
import { describeField } from "../../../../shared/switch-description"
import type { SwitchProps } from "../../../../shared/types"

export function Switch({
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
  const {
    element: container,
    rootProps: wrapperProps,
    slotClass,
  } = useSlotRecipe("switch", { rootProps, rootRef, slotProps, size })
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
    <div ref={container} {...wrapperProps}>
      <Primitive.Root
        className={slotClass("root")}
        checked={checked}
        defaultChecked={defaultChecked}
        disabled={disabled}
        required={required}
        name={name}
        value={value}
        invalid={Boolean(error) || field?.invalid}
        onCheckedChange={(event) => onCheckedChange?.(event.checked)}
      >
        <Primitive.Control className={slotClass("control")}>
          <Primitive.Thumb className={slotClass("thumb")} />
        </Primitive.Control>
        <Primitive.Label className={slotClass("label")}>
          {validateAccessibleText(label, "Switch", "label")}
        </Primitive.Label>
        <Primitive.HiddenInput
          ref={input}
          role="switch"
          aria-describedby={describedBy}
        />
      </Primitive.Root>
      {hasDescription && (
        <p
          id={descriptionId}
          className={slotClass("description", "rd-description")}
        >
          {description}
        </p>
      )}
      {error && (
        <p id={errorId} className={slotClass("error", "rd-error")}>
          {error}
        </p>
      )}
    </div>
  )
}
