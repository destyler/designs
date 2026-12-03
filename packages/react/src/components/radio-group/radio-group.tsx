import { resolveRecipeStyles } from "../../styled-system/use-slot-recipe"
import { resolveOrientation } from "../../../../shared/component-api"
import { useId, useMemo } from "react"
import { Radio as Primitive } from "@destyler-kit/react"
import {
  radioItemIds,
  validateRadioGroup,
  type RadioGroupProps,
} from "../../../../shared/RadioGroup"

export function RadioGroup({
  label,
  items,
  value,
  defaultValue,
  disabled,
  name,
  required,
  orientation,
  size,
  slotProps,
  onValueChange,
}: RadioGroupProps) {
  const id = useId()
  const ids = useMemo(() => radioItemIds(id), [id])
  const options = validateRadioGroup(label, items)
  const { attributes, slotClass } = resolveRecipeStyles("radio-group", {
    size,
    orientation,
    slotProps,
  })
  return (
    <Primitive.Root
      className={slotClass("root", "rd-component rd-radio-group")}
      {...attributes}
      ids={ids}
      value={value}
      defaultValue={defaultValue}
      disabled={disabled}
      name={name}
      orientation={resolveOrientation("radio-group", orientation)}
      aria-required={required || undefined}
      aria-disabled={disabled || undefined}
      onValueChange={(event) => onValueChange?.(event.value)}
    >
      <Primitive.Label className={slotClass("label")}>{label}</Primitive.Label>
      <div className={slotClass("items", "rd-radio-group-items")}>
        {options.map((item) => (
          <Primitive.Item
            className={slotClass("item")}
            key={item.value}
            value={item.value}
            disabled={item.disabled}
          >
            <Primitive.ItemControl className={slotClass("itemControl")} />
            <Primitive.ItemText className={slotClass("itemText")}>
              {item.label}
            </Primitive.ItemText>
            <Primitive.ItemHiddenInput required={required} />
          </Primitive.Item>
        ))}
      </div>
    </Primitive.Root>
  )
}
