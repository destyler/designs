<script lang="ts">
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
  import { untrack } from 'svelte'
  import { ColorPicker as Primitive, parseColor } from '@destyler-kit/svelte/color-picker'
  import { colorPickerModel, colorHex, draftHex, initialColor, watchColorPickerOutside, restoreColorPickerFocus } from './model.js'
  import type { ColorPickerProps } from './types.js'
  import Content from './content.svelte'
  import type { ColorPickerSlot } from '../../styled-system/recipe-contract.js'

  const props: ColorPickerProps = $props()
  let local = $state(untrack(() => initialColor(props.defaultValue, props.showAlpha)))
  const model = $derived(colorPickerModel(props, local))
  let open = $state(false)
  let edited = $state(false)
  let draft = $state.raw(untrack(() => parseColor(model.color || '#000000')))
  const selected = $derived(open ? draft : parseColor(model.color || '#000000'))
  const hex = $derived(colorHex(selected, props.showAlpha))
  const empty = $derived(open ? !model.color && !edited : !model.color)
  const id = $props.id()
  let input: HTMLInputElement | undefined = $state()
  $effect(() => { const value = open && !empty ? hex : model.color; if (input) input.value = value })

  $effect(() => { const color = model.color; draft = parseColor(color || "#000000"); edited = false })
  $effect(() => { if (props.disabled) open = false })

  $effect(() => { if (open && input) return watchColorPickerOutside(input, () => { open = false }) })

  const slot = (name: ColorPickerSlot, fallback?: string) => resolveSlotClass(props.slotProps, name, fallback)
  function update(next: ReturnType<typeof parseColor>) {
    if (props.disabled) return
    draft = next
    edited = true
    props.onActiveChange?.(colorHex(next, props.showAlpha))
  }
  function changeOpen(next: boolean) {
    if (next && props.disabled) return
    draft = parseColor(model.color || '#000000')
    edited = false
    open = next
  }
  function commit(next: string) {
    if (!props.disabled && next !== model.color) {
      if (props.value === undefined) local = next
      props.onValueChange?.(next)
    }
    open = false
    edited = false
    restoreColorPickerFocus(input)
  }
  function readInput() {
    if (!open) return model.color
    if (empty && !input?.value.trim()) return ''
    const next = draftHex(input?.value ?? '', hex, props.showAlpha)
    if (input) input.value = next
    if (next !== hex || empty) update(parseColor(next))
    return next
  }
  function onEscape(event: KeyboardEvent) {
    if (event.key !== "Escape" || event.isComposing) return
    event.preventDefault()
    event.stopPropagation()
    changeOpen(false)
    restoreColorPickerFocus(input)
  }
  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.isComposing) { event.preventDefault(); readInput() }
  }
</script>

<Primitive.Root {...resolveRecipeApi('color-picker', props)} class={slot('root', 'rd-component rd-color-picker')} value={selected} disabled={props.disabled}
  ids={{ trigger: id, label: id + '-label' }} format="hsba" {open} closeOnSelect={false}
  positioning={{ placement: 'bottom', gutter: 0 }} initialFocusEl={() => input ?? null}
  onOpenChange={({ open }) => changeOpen(open)} onValueChange={({ value }) => update(value)}>
  <label id={id + '-label'} class={slot('label')} for={id}>{model.label}</label>
  <Primitive.Control class={slot('control')}>
    <Primitive.Trigger class={slot('trigger')} aria-haspopup="dialog" aria-expanded={open}>
      <span data-rd-slot="color-picker-swatch-frame" class={slot('swatchFrame')} data-alpha={props.showAlpha ? '' : undefined}>
        <Primitive.ValueSwatch class={slot('valueSwatch')} aria-hidden="true" data-empty={empty ? '' : undefined}>
        <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d={empty ? 'M4 4l8 8M12 4l-8 8' : 'm4 6 4 4 4-4'} fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
      </Primitive.ValueSwatch>
      </span>
    </Primitive.Trigger>
  </Primitive.Control>
  <Primitive.Positioner class={slot('positioner')}>
    <Content class={slot('content')} label={model.label + ' color panel'} onkeydown={onEscape}>
      <div data-rd-slot="color-picker-panel" class={slot('panel')}>
        <Primitive.Area class={slot('area')} xChannel="saturation" yChannel="brightness">
          <Primitive.AreaBackground class={slot('areaBackground')} />
          <Primitive.AreaThumb class={slot('areaThumb')} />
        </Primitive.Area>
        <Primitive.ChannelSlider class={slot('hueSlider')} channel="hue" orientation="vertical">
          <Primitive.ChannelSliderTrack class={slot('channelSliderTrack')} />
          <Primitive.ChannelSliderThumb class={slot('channelSliderThumb')} />
        </Primitive.ChannelSlider>
      </div>
      {#if props.showAlpha}
        <Primitive.ChannelSlider class={slot('alphaSlider')} channel="alpha">
          <Primitive.ChannelSliderTrack class={slot('channelSliderTrack')} />
          <Primitive.ChannelSliderThumb class={slot('channelSliderThumb')} />
        </Primitive.ChannelSlider>
      {/if}
      {#if model.presets.length}
        <Primitive.SwatchGroup class={slot('swatchGroup')} aria-label="Preset colors">
          {#each model.presets as preset (preset)}
            <Primitive.SwatchTrigger class={slot('swatchTrigger')} value={preset} aria-label={`Select ${preset}`} aria-pressed={colorHex(parseColor(preset), props.showAlpha) === hex} />
          {/each}
        </Primitive.SwatchGroup>
      {/if}
      <div data-rd-slot="color-picker-footer" class={slot('footer')}>
        <input bind:this={input} class={slot('input', 'rd-color-hex')} aria-label={model.label + ' hex value'} type="text" value={empty ? '' : hex} autocomplete="off" spellcheck={false} onblur={readInput} onkeydown={onKeyDown} />
        <div data-rd-slot="color-picker-actions" class={slot('actions')}>
          {#if props.clearable !== false}<button type="button" data-rd-slot="color-picker-clear-trigger" class={slot('clearTrigger')} onclick={() => commit('')}>Clear</button>{/if}
          <button type="button" data-rd-slot="color-picker-confirm-trigger" class={slot('confirmTrigger')} onclick={() => commit(readInput())}>OK</button>
        </div>
      </div>
    </Content>
  </Primitive.Positioner>
</Primitive.Root>
