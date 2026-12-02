import { resolveRecipeApi, resolveSlotClass, resolveRootApi, attachRootRef } from '../../shared/component-api'
import { createEffect, createMemo, createUniqueId, Show, onCleanup, untrack } from 'solid-js'
import { NumberInput as Primitive } from '@destyler-kit/solid/number-input'
import { useFieldContext } from '@destyler-kit/solid/field'
import { numberInputOptions, type NumberInputProps } from '../../shared/NumberInput'
import { describeField } from '../../shared/switch-description'

export function NumberInput(props: NumberInputProps) {
  const id = createUniqueId()
  const field = useFieldContext()
  let input: HTMLInputElement | undefined
  const options = createMemo(() => numberInputOptions(props))
  const text = createMemo(() => describeField(id, props.description, props.error, field?.()?.ariaDescribedby))
  createEffect(() => input?.setCustomValidity(props.error ?? ''))
  let wrapper:HTMLDivElement|undefined
  const readyRoot=createMemo(()=>resolveRootApi(props.rootProps))
  createEffect(()=>{const callback=props.rootRef;const cleanup=untrack(()=>attachRootRef(callback,wrapper));if(cleanup)onCleanup(cleanup)})
  return <div ref={wrapper} class={readyRoot().className} {...readyRoot().attributes} {...resolveRecipeApi('number-input',props)}>
    <Primitive.Root class={resolveSlotClass(props.slotProps,'root')} {...options()} name={props.name} form={props.form} value={props.value} defaultValue={props.defaultValue}
      disabled={props.disabled} required={props.required} readOnly={props.readOnly}
      invalid={Boolean(props.error) || field?.()?.invalid} onValueChange={event => props.onValueChange?.(event.value)}>
      <Primitive.Label class={resolveSlotClass(props.slotProps,'label')}>{props.label}</Primitive.Label>
      <Primitive.Control class={resolveSlotClass(props.slotProps,'control')}>
        <Primitive.DecrementTrigger class={resolveSlotClass(props.slotProps,'decrementTrigger')}><span aria-hidden="true">−</span></Primitive.DecrementTrigger>
        <Primitive.Input class={resolveSlotClass(props.slotProps,'input')} ref={input} aria-describedby={text().describedBy} />
        <Primitive.IncrementTrigger class={resolveSlotClass(props.slotProps,'incrementTrigger')}><span aria-hidden="true">+</span></Primitive.IncrementTrigger>
      </Primitive.Control>
    </Primitive.Root>
    <Show when={text().hasDescription}><p id={text().descriptionId} class={resolveSlotClass(props.slotProps,'description','rd-description')}>{props.description}</p></Show>
    <Show when={props.error}><p id={text().errorId} class={resolveSlotClass(props.slotProps,'error','rd-error')}>{props.error}</p></Show>
  </div>
}
