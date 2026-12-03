import * as Parts from "./namespace"
import {
  RadioGroupRecipeProvider,
  RadioGroupRootSlot,
  useRadioGroupRecipeProps,
} from "./radio-group"
import { resolveRecipeStyles } from "../../styled-system/use-slot-recipe"
import { resolveOrientation } from "../../../../shared/component-api"
import { useId, useMemo } from "react"
import {
  radioItemIds,
  validateRadioGroup,
  type RadioGroupProps,
} from "../../../../shared/RadioGroup"

export function RadioGroupReady({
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
  const recipeProps = useRadioGroupRecipeProps({ size, orientation, slotProps })
  const { attributes } = resolveRecipeStyles("radio-group", recipeProps)
  return (
    <RadioGroupRecipeProvider options={recipeProps}>
      <RadioGroupRootSlot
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
        <Parts.Label>{label}</Parts.Label>
        <Parts.Items>
          {options.map((item) => (
            <Parts.Item
              key={item.value}
              value={item.value}
              disabled={item.disabled}
            >
              <Parts.ItemControl />
              <Parts.ItemText>{item.label}</Parts.ItemText>
              <Parts.ItemHiddenInput required={required} />
            </Parts.Item>
          ))}
        </Parts.Items>
      </RadioGroupRootSlot>
    </RadioGroupRecipeProvider>
  )
}
