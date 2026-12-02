import { resolveRecipeApi, resolveOrientation, resolveSlotClass } from '../../shared/component-api'
import { useId, useMemo } from 'react'
import { Radio as Primitive } from '@destyler-kit/react'
import { radioItemIds, validateRadioGroup, type RadioGroupProps } from '../../shared/RadioGroup'

export function RadioGroup({ label, items, value, defaultValue, disabled, name, required, orientation, size, slotProps,
  onValueChange }: RadioGroupProps) {
  const id = useId()
  const ids = useMemo(() => radioItemIds(id), [id])
  const options = validateRadioGroup(label, items)
  return <Primitive.Root className={resolveSlotClass(slotProps,'root','rd-component rd-radio-group')} {...resolveRecipeApi('radio-group',{size,orientation})} ids={ids} value={value} defaultValue={defaultValue}
    disabled={disabled} name={name} orientation={resolveOrientation('radio-group',orientation)} aria-required={required || undefined} aria-disabled={disabled || undefined}
    onValueChange={event => onValueChange?.(event.value)}>
    <Primitive.Label className={resolveSlotClass(slotProps,'label')}>{label}</Primitive.Label>
    <div className={resolveSlotClass(slotProps,'items','rd-radio-group-items')}>
      {options.map(item => <Primitive.Item className={resolveSlotClass(slotProps,'item')} key={item.value} value={item.value} disabled={item.disabled}>
        <Primitive.ItemControl className={resolveSlotClass(slotProps,'itemControl')} />
        <Primitive.ItemText className={resolveSlotClass(slotProps,'itemText')}>{item.label}</Primitive.ItemText>
        <Primitive.ItemHiddenInput required={required} />
      </Primitive.Item>)}
    </div>
  </Primitive.Root>
}
