import { createEffect, createMemo, createUniqueId, Show, onCleanup, untrack } from 'solid-js'
import { Switch as Primitive } from '@destyler-ui/solid/switch'
import { useFieldContext } from '@destyler-ui/solid/field'
import { validateAccessibleText } from '../accessible-text'
import { describeField } from '../switch-description'
import { resolveRootApi, attachRootRef } from '../component-api'
import type { SwitchProps } from '../types'

export function Switch(props: SwitchProps) {
  let container:HTMLDivElement|undefined
  const root=createMemo(()=>resolveRootApi(props.rootProps))
  createEffect(()=>{const callback=props.rootRef;const cleanup=untrack(()=>attachRootRef(callback,container));if(cleanup)onCleanup(cleanup)})
  const id = createUniqueId()
  const field = useFieldContext()
  let input: HTMLInputElement | undefined
  const text = createMemo(() => describeField(id, props.description, props.error, field?.()?.ariaDescribedby))
  createEffect(() => input?.setCustomValidity(props.error ?? ''))
  return <div ref={container} class={root().className} {...root().attributes}>
    <Primitive.Root checked={props.checked} defaultChecked={props.defaultChecked} disabled={props.disabled} required={props.required}
      name={props.name} value={props.value} invalid={Boolean(props.error) || field?.()?.invalid}
      onCheckedChange={event => props.onCheckedChange?.(event.checked)}>
      <Primitive.Control><Primitive.Thumb /></Primitive.Control>
      <Primitive.Label>{validateAccessibleText(props.label, 'Switch', 'label')}</Primitive.Label>
      <Primitive.HiddenInput ref={input} role="switch" aria-describedby={text().describedBy} />
    </Primitive.Root>
    <Show when={text().hasDescription}><p id={text().descriptionId} class="rd-description">{props.description}</p></Show>
    <Show when={props.error}><p id={text().errorId} class="rd-error">{props.error}</p></Show>
  </div>
}
