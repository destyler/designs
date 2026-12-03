import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { useId } from 'react'
import { Field as UI } from '@destyler-kit/react'
import { fieldText } from './model'
import type { FieldProps } from './types'

export function Field({
  label, description, error, disabled, required, readOnly, onValueChange,
  value, defaultValue, slotProps, name, type, placeholder, autoComplete, size
}: FieldProps) {
  const text = fieldText(useId(), label, description, error)
  return <UI.Root {...resolveRecipeApi('field', { size })} className={resolveSlotClass(slotProps,'root','rd-component rd-field')} ids={text.ids} disabled={disabled}
    required={required} readOnly={readOnly} invalid={Boolean(text.error)}>
    <UI.Label className={resolveSlotClass(slotProps,'label')}>{text.label}</UI.Label>
    <UI.Input className={resolveSlotClass(slotProps,'input')} name={name} type={type} placeholder={placeholder} autoComplete={autoComplete} {...value === undefined ? { defaultValue } : { value }}
      aria-describedby={text.describedBy} onChange={event => onValueChange?.(event.currentTarget.value)} />
    {text.description && <UI.HelperText className={resolveSlotClass(slotProps,'description','rd-description')}>{text.description}</UI.HelperText>}
    {text.error && <UI.ErrorText className={resolveSlotClass(slotProps,'error','rd-error')}>{text.error}</UI.ErrorText>}
  </UI.Root>
}
