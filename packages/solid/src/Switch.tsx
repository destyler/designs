import { createEffect, createMemo, createUniqueId, Show, onCleanup, untrack } from 'solid-js'
import { Switch as Primitive } from '@destyler-kit/solid/switch'
import { useFieldContext } from '@destyler-kit/solid/field'
import { validateAccessibleText } from '../../shared/accessible-text'
import { describeField } from '../../shared/switch-description'
import { resolveRootApi, attachRootRef, attachNativeRef, resolveSlotClass, resolveRecipeApi } from '../../shared/component-api'
import type { SwitchProps } from '../../shared/types'

export function Switch(props: SwitchProps) {
  let container:HTMLDivElement|undefined
  const root=createMemo(()=>resolveRootApi(props.rootProps))
  createEffect(()=>{const callback=props.rootRef;const cleanup=untrack(()=>attachRootRef(callback,container));if(cleanup)onCleanup(cleanup)})
  createEffect(()=>{const callback=props.inputRef;const cleanup=untrack(()=>attachNativeRef('switch',callback,container));if(cleanup)onCleanup(cleanup)})
  const id = createUniqueId()
  const field = useFieldContext()
  let input: HTMLInputElement | undefined
  const text = createMemo(() => describeField(id, props.description, props.error, field?.()?.ariaDescribedby))
  createEffect(() => input?.setCustomValidity(props.error ?? ''))
  return <div ref={container} class={root().className} {...root().attributes} {...resolveRecipeApi('switch',props)}>
    <Primitive.Root class={resolveSlotClass(props.slotProps,'root')} checked={props.checked} defaultChecked={props.defaultChecked} disabled={props.disabled} required={props.required}
      name={props.name} value={props.value} invalid={Boolean(props.error) || field?.()?.invalid}
      onCheckedChange={event => props.onCheckedChange?.(event.checked)}>
      <Primitive.Control class={resolveSlotClass(props.slotProps,'control')}><Primitive.Thumb class={resolveSlotClass(props.slotProps,'thumb')} /></Primitive.Control>
      <Primitive.Label class={resolveSlotClass(props.slotProps,'label')}>{validateAccessibleText(props.label, 'Switch', 'label')}</Primitive.Label>
      <Primitive.HiddenInput ref={input} role="switch" aria-describedby={text().describedBy} />
    </Primitive.Root>
    <Show when={text().hasDescription}><p id={text().descriptionId} class={resolveSlotClass(props.slotProps,'description','rd-description')}>{props.description}</p></Show>
    <Show when={props.error}><p id={text().errorId} class={resolveSlotClass(props.slotProps,'error','rd-error')}>{props.error}</p></Show>
  </div>
}
