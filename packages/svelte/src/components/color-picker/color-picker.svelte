<script lang="ts">
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
  import { untrack } from 'svelte'
  import { ColorPicker as Primitive, parseColor } from '@destyler-kit/svelte/color-picker'
  import { colorPickerModel, commitColorInput, handleColorInputKey, initialColor } from './model.js'
import type { ColorPickerProps } from './types.js'

  const props: ColorPickerProps = $props()
  let local = $state(untrack(() => initialColor(props.defaultValue)))
  const model = $derived(colorPickerModel(props, local))
  const selected = $derived(parseColor(model.color))
  const id = $props.id()

  function change(next: string) {
    if (props.disabled || next === model.color) return
    if (props.value === undefined) local = next
    props.onValueChange?.(next)
  }
</script>

<Primitive.Root {...resolveRecipeApi('color-picker', props)} class={resolveSlotClass(props.slotProps, 'root', 'rd-component rd-color-picker')} value={selected} disabled={props.disabled}
  onValueChange={({ value }) => change(value.toString('hex'))}>
  <label class={resolveSlotClass(props.slotProps, 'label')} for={id}>{model.label}</label>
  <Primitive.Control class={resolveSlotClass(props.slotProps, 'control')}>
    <input {id} class={resolveSlotClass(props.slotProps, 'input', 'rd-color-hex')} type="text" value={model.color} disabled={props.disabled}
      autocomplete="off" spellcheck={false}
      onblur={event => commitColorInput(event.currentTarget, model.color, change)}
      onkeydown={event => handleColorInputKey(event, event.currentTarget, model.color, change)} />
    <Primitive.ValueSwatch class={resolveSlotClass(props.slotProps, 'valueSwatch')} aria-hidden="true" />
  </Primitive.Control>
  {#if model.presets.length}
    <Primitive.SwatchGroup class={resolveSlotClass(props.slotProps, 'swatchGroup')} aria-label="Preset colors">
      {#each model.presets as preset (preset)}
        <Primitive.SwatchTrigger class={resolveSlotClass(props.slotProps, 'swatchTrigger')} value={preset} aria-label={`Select ${preset}`} aria-pressed={preset === model.color} />
      {/each}
    </Primitive.SwatchGroup>
  {/if}
</Primitive.Root>
