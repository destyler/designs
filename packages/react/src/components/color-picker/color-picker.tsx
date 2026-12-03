import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { useId, useLayoutEffect, useRef, useState } from 'react'
import { ColorPicker as Primitive, parseColor } from '@destyler-kit/react'
import { colorPickerModel, commitColorInput, handleColorInputKey, initialColor } from './model'
import type { ColorPickerProps } from './types'

export function ColorPicker(props: ColorPickerProps) {
  const [local, setLocal] = useState(() => initialColor(props.defaultValue))
  const { label, color, presets } = colorPickerModel(props, local)
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  useLayoutEffect(() => { if (input.current) input.current.value = color }, [color])

  function change(next: string) {
    if (props.disabled || next === color) return
    if (props.value === undefined) setLocal(next)
    props.onValueChange?.(next)
  }

  return <Primitive.Root {...resolveRecipeApi('color-picker', props)} className={resolveSlotClass(props.slotProps, 'root', 'rd-component rd-color-picker')} value={parseColor(color)} disabled={props.disabled}
    onValueChange={({ value }) => change(value.toString('hex'))}>
    <label className={resolveSlotClass(props.slotProps, 'label')} htmlFor={id}>{label}</label>
    <Primitive.Control className={resolveSlotClass(props.slotProps, 'control')}>
      <input ref={input} id={id} className={resolveSlotClass(props.slotProps, 'input', 'rd-color-hex')} type="text" defaultValue={color} disabled={props.disabled}
        autoComplete="off" spellCheck={false}
        onBlur={event => commitColorInput(event.currentTarget, color, change)}
        onKeyDown={event => handleColorInputKey(event.nativeEvent, event.currentTarget, color, change)} />
      <Primitive.ValueSwatch className={resolveSlotClass(props.slotProps, 'valueSwatch')} aria-hidden="true" />
    </Primitive.Control>
    {presets.length > 0 && <Primitive.SwatchGroup className={resolveSlotClass(props.slotProps, 'swatchGroup')} aria-label="Preset colors">
      {presets.map(preset => <Primitive.SwatchTrigger className={resolveSlotClass(props.slotProps, 'swatchTrigger')} key={preset} value={preset} aria-label={`Select ${preset}`} aria-pressed={preset === color} />)}
    </Primitive.SwatchGroup>}
  </Primitive.Root>
}
