import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { createMemo, createSignal, createUniqueId, For, Show } from 'solid-js'
import { ColorPicker as Primitive, parseColor } from '@destyler-kit/solid/color-picker'
import { colorPickerModel, commitColorInput, handleColorInputKey, initialColor } from './model'
import type { ColorPickerProps } from './types'

export function ColorPicker(props: ColorPickerProps) {
  const [local, setLocal] = createSignal(initialColor(props.defaultValue))
  const model = createMemo(() => colorPickerModel(props, local()))
  const selected = createMemo(() => parseColor(model().color))
  const id = createUniqueId()

  function change(next: string) {
    if (props.disabled || next === model().color) return
    if (props.value === undefined) setLocal(next)
    props.onValueChange?.(next)
  }

  return <Primitive.Root {...resolveRecipeApi('color-picker', props)} class={resolveSlotClass(props.slotProps, 'root', 'rd-component rd-color-picker')} value={selected()} disabled={props.disabled}
    onValueChange={({ value }) => change(value.toString('hex'))}>
    <label class={resolveSlotClass(props.slotProps, 'label')} for={id}>{model().label}</label>
    <Primitive.Control class={resolveSlotClass(props.slotProps, 'control')}>
      <input id={id} class={resolveSlotClass(props.slotProps, 'input', 'rd-color-hex')} type="text" value={model().color} disabled={props.disabled}
        autocomplete="off" spellcheck={false}
        onBlur={event => commitColorInput(event.currentTarget, model().color, change)}
        onKeyDown={event => handleColorInputKey(event, event.currentTarget, model().color, change)} />
      <Primitive.ValueSwatch class={resolveSlotClass(props.slotProps, 'valueSwatch')} aria-hidden="true" />
    </Primitive.Control>
    <Show when={model().presets.length > 0}>
      <Primitive.SwatchGroup class={resolveSlotClass(props.slotProps, 'swatchGroup')} aria-label="Preset colors">
        <For each={model().presets}>{preset =>
          <Primitive.SwatchTrigger class={resolveSlotClass(props.slotProps, 'swatchTrigger')} value={preset} aria-label={`Select ${preset}`} aria-pressed={preset === model().color} />
        }</For>
      </Primitive.SwatchGroup>
    </Show>
  </Primitive.Root>
}
