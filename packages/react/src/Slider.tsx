import { resolveRecipeApi, resolveOrientation, resolveSlotClass } from '../../shared/component-api'
import { Slider as Primitive } from '@destyler-kit/react';
import { resolveSlider, type SliderProps } from '../../shared/Slider';

export function Slider(props: SliderProps) {
  const { label, ...resolved } = resolveSlider(props);
  return <Primitive.Root className={resolveSlotClass(props.slotProps,'root','rd-component rd-slider')} {...resolveRecipeApi('slider',props)} {...resolved} orientation={resolveOrientation('slider',props.orientation)} name={props.name} disabled={props.disabled}
    thumbAlignment="center" onValueChange={event => props.onValueChange?.(event.value[0])}>
    <Primitive.Label className={resolveSlotClass(props.slotProps,'label')}>{label}</Primitive.Label>
    <div className={resolveSlotClass(props.slotProps,'controlWrap','rd-slider-control-wrap')}><Primitive.Control className={resolveSlotClass(props.slotProps,'control')}>
      <Primitive.Track className={resolveSlotClass(props.slotProps,'track')}><Primitive.Range className={resolveSlotClass(props.slotProps,'range')} /></Primitive.Track>
      <Primitive.Thumb className={resolveSlotClass(props.slotProps,'thumb')} index={0}><Primitive.HiddenInput disabled={props.disabled} /></Primitive.Thumb>
    </Primitive.Control></div>
  </Primitive.Root>;
}
