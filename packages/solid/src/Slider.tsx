import { resolveRecipeApi, resolveOrientation, resolveSlotClass } from '../../shared/component-api'
import { createMemo } from 'solid-js';
import { Slider as Primitive } from '@destyler-kit/solid/slider';
import { resolveSlider, type SliderProps } from '../../shared/Slider';

export function Slider(props: SliderProps) {
  const resolved = createMemo(() => resolveSlider(props));
  return <Primitive.Root class={resolveSlotClass(props.slotProps,'root','rd-component rd-slider')} {...resolveRecipeApi('slider',props)} orientation={resolveOrientation('slider',props.orientation)} min={resolved().min} max={resolved().max} step={resolved().step}
    value={resolved().value} defaultValue={resolved().defaultValue} name={props.name} disabled={props.disabled}
    thumbAlignment="center" onValueChange={event => props.onValueChange?.(event.value[0])}>
    <Primitive.Label class={resolveSlotClass(props.slotProps,'label')}>{resolved().label}</Primitive.Label>
    <div class={resolveSlotClass(props.slotProps,'controlWrap','rd-slider-control-wrap')}><Primitive.Control class={resolveSlotClass(props.slotProps,'control')}>
      <Primitive.Track class={resolveSlotClass(props.slotProps,'track')}><Primitive.Range class={resolveSlotClass(props.slotProps,'range')} /></Primitive.Track>
      <Primitive.Thumb class={resolveSlotClass(props.slotProps,'thumb')} index={0}><Primitive.HiddenInput disabled={props.disabled} /></Primitive.Thumb>
    </Primitive.Control></div>
  </Primitive.Root>;
}
