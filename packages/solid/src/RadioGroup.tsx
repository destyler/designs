import { resolveRecipeApi, resolveOrientation, resolveSlotClass } from '../../shared/component-api'
import { createMemo, createUniqueId, For } from 'solid-js'
import { Radio as Primitive } from '@destyler-kit/solid/radio'
import { radioItemIds, validateRadioGroup, type RadioGroupProps } from '../../shared/RadioGroup'

export function RadioGroup(props: RadioGroupProps) {
  const ids = radioItemIds(createUniqueId())
  const options = createMemo(() => validateRadioGroup(props.label, props.items))
  return <Primitive.Root class={resolveSlotClass(props.slotProps,'root','rd-component rd-radio-group')} {...resolveRecipeApi('radio-group',props)} ids={ids} value={props.value} defaultValue={props.defaultValue}
    disabled={props.disabled} name={props.name} orientation={resolveOrientation('radio-group',props.orientation)} aria-required={props.required || undefined} aria-disabled={props.disabled || undefined}
    onValueChange={event => props.onValueChange?.(event.value)}>
    <Primitive.Label class={resolveSlotClass(props.slotProps,'label')}>{props.label}</Primitive.Label>
    <div class={resolveSlotClass(props.slotProps,'items','rd-radio-group-items')}>
      <For each={options()}>{item => <Primitive.Item class={resolveSlotClass(props.slotProps,'item')} value={item.value} disabled={item.disabled}>
        <Primitive.ItemControl class={resolveSlotClass(props.slotProps,'itemControl')} />
        <Primitive.ItemText class={resolveSlotClass(props.slotProps,'itemText')}>{item.label}</Primitive.ItemText>
        <Primitive.ItemHiddenInput required={props.required} />
      </Primitive.Item>}</For>
    </div>
  </Primitive.Root>
}
