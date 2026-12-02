<script lang="ts">
import { resolveRecipeApi, resolveOrientation, resolveSlotClass } from '../../shared/component-api'
  import { Slider as Primitive } from '@destyler-kit/svelte/slider';
  import { resolveSlider, type SliderProps } from '../../shared/Slider';

  let props: SliderProps = $props();
  const resolved = $derived(resolveSlider(props));
</script>

<Primitive.Root class={resolveSlotClass(props.slotProps,'root','rd-component rd-slider')} {...resolveRecipeApi('slider',props)} orientation={resolveOrientation('slider',props.orientation)} min={resolved.min} max={resolved.max} step={resolved.step}
  value={resolved.value} defaultValue={resolved.defaultValue} name={props.name} disabled={props.disabled}
  thumbAlignment="center" onValueChange={event => props.onValueChange?.(event.value[0])}>
  <Primitive.Label class={resolveSlotClass(props.slotProps,'label')}>{resolved.label}</Primitive.Label>
  <div class={resolveSlotClass(props.slotProps,'controlWrap','rd-slider-control-wrap')}><Primitive.Control class={resolveSlotClass(props.slotProps,'control')}>
    <Primitive.Track class={resolveSlotClass(props.slotProps,'track')}><Primitive.Range class={resolveSlotClass(props.slotProps,'range')} /></Primitive.Track>
    <Primitive.Thumb class={resolveSlotClass(props.slotProps,'thumb')} index={0}><Primitive.HiddenInput disabled={props.disabled} /></Primitive.Thumb>
  </Primitive.Control></div>
</Primitive.Root>
