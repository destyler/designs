import { resolveRecipeApi, resolveSlotClass, resolveRootApi, attachRootRef } from '../../shared/component-api'
import { useEffect, useId, useRef } from 'react'
import { NumberInput as Primitive, useFieldContext } from '@destyler-kit/react'
import { numberInputOptions, type NumberInputProps } from '../../shared/NumberInput'
import { describeField } from '../../shared/switch-description'

export function NumberInput({ label, min, max, step, description, error, onValueChange, rootProps, rootRef, slotProps, size, name, form, value, defaultValue, disabled, required, readOnly }: NumberInputProps) {
  const input = useRef<HTMLInputElement>(null)
  const id = useId()
  const field = useFieldContext()
  const text = describeField(id, description, error, field?.ariaDescribedby)
  useEffect(() => { input.current?.setCustomValidity(error ?? '') }, [error])
  const wrapper=useRef<HTMLDivElement>(null)
  const readyRoot=resolveRootApi(rootProps)
  useEffect(()=>attachRootRef(rootRef,wrapper.current),[rootRef])
  return <div ref={wrapper} className={readyRoot.className} {...readyRoot.attributes} {...resolveRecipeApi('number-input',{size})}>
    <Primitive.Root className={resolveSlotClass(slotProps,'root')} {...numberInputOptions({ label, min, max, step })} name={name} form={form} value={value} defaultValue={defaultValue} disabled={disabled} required={required} readOnly={readOnly}
      invalid={Boolean(error) || field?.invalid} onValueChange={event => onValueChange?.(event.value)}>
      <Primitive.Label className={resolveSlotClass(slotProps,'label')}>{label}</Primitive.Label>
      <Primitive.Control className={resolveSlotClass(slotProps,'control')}>
        <Primitive.DecrementTrigger className={resolveSlotClass(slotProps,'decrementTrigger')}><span aria-hidden="true">−</span></Primitive.DecrementTrigger>
        <Primitive.Input className={resolveSlotClass(slotProps,'input')} ref={input} aria-describedby={text.describedBy} />
        <Primitive.IncrementTrigger className={resolveSlotClass(slotProps,'incrementTrigger')}><span aria-hidden="true">+</span></Primitive.IncrementTrigger>
      </Primitive.Control>
    </Primitive.Root>
    {text.hasDescription && <p id={text.descriptionId} className={resolveSlotClass(slotProps,'description','rd-description')}>{description}</p>}
    {error && <p id={text.errorId} className={resolveSlotClass(slotProps,'error','rd-error')}>{error}</p>}
  </div>
}
