import { useEffect, useId, useRef } from 'react'
import { Switch as Primitive, useFieldContext } from '@destyler-kit/react'
import { validateAccessibleText } from '../../shared/accessible-text'
import { describeField } from '../../shared/switch-description'
import { resolveRootApi, attachRootRef, attachNativeRef, resolveSlotClass, resolveRecipeApi } from '../../shared/component-api'
import type { SwitchProps } from '../../shared/types'

export function Switch({ label, description, error, checked, defaultChecked, disabled, required, name, value, onCheckedChange, rootProps, rootRef, inputRef, slotProps, size }: SwitchProps) {
  const container=useRef<HTMLDivElement>(null)
  const root=resolveRootApi(rootProps)
  useEffect(()=>attachRootRef(rootRef,container.current),[rootRef])
  useEffect(()=>attachNativeRef('switch',inputRef,container.current),[inputRef])
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const field = useFieldContext()
  const { hasDescription, descriptionId, errorId, describedBy } = describeField(id, description, error, field?.ariaDescribedby)
  useEffect(() => { input.current?.setCustomValidity(error ?? '') }, [error])
  return <div ref={container} className={root.className} {...root.attributes} {...resolveRecipeApi('switch',{size})}>
    <Primitive.Root className={resolveSlotClass(slotProps,'root')} checked={checked} defaultChecked={defaultChecked} disabled={disabled} required={required} name={name} value={value} invalid={Boolean(error) || field?.invalid} onCheckedChange={event => onCheckedChange?.(event.checked)}>
      <Primitive.Control className={resolveSlotClass(slotProps,'control')}><Primitive.Thumb className={resolveSlotClass(slotProps,'thumb')} /></Primitive.Control>
      <Primitive.Label className={resolveSlotClass(slotProps,'label')}>{validateAccessibleText(label, 'Switch', 'label')}</Primitive.Label>
      <Primitive.HiddenInput ref={input} role="switch" aria-describedby={describedBy} />
    </Primitive.Root>
    {hasDescription && <p id={descriptionId} className={resolveSlotClass(slotProps,'description','rd-description')}>{description}</p>}
    {error && <p id={errorId} className={resolveSlotClass(slotProps,'error','rd-error')}>{error}</p>}
  </div>
}
