<script lang="ts">
  import { createSlotRecipe } from '../../styled-system/create-slot-recipe.svelte.js'
  import { resolveOrientation } from '../../styled-system/recipe-contract.js'
  import { Slider as Primitive } from '@destyler-kit/svelte/slider';
  import { resolveSlider } from './model.js'
import type { SliderProps } from './types.js';

  let props: SliderProps = $props();
  const resolved = $derived(resolveSlider(props));
  const recipe = createSlotRecipe('slider', () => props)
</script>

<Primitive.Root class={recipe.slotClass('root','rd-component rd-slider')} {...recipe.root.recipe} orientation={resolveOrientation('slider',props.orientation)} min={resolved.min} max={resolved.max} step={resolved.step}
  value={resolved.value} defaultValue={resolved.defaultValue} name={props.name} disabled={props.disabled}
  thumbAlignment="contain" onValueChange={event => props.onValueChange?.(event.value[0])}>
  <Primitive.Label class={recipe.slotClass('label')}>{resolved.label}</Primitive.Label>
  <div class={recipe.slotClass('controlWrap','rd-slider-control-wrap')}><Primitive.Control class={recipe.slotClass('control')}>
    <Primitive.Track class={recipe.slotClass('track')}><Primitive.Range class={recipe.slotClass('range')} /></Primitive.Track>
    <Primitive.Thumb class={recipe.slotClass('thumb')} index={0}><Primitive.HiddenInput disabled={props.disabled} /><Primitive.ValueText class={recipe.slotClass('valueText')} aria-hidden="true" /></Primitive.Thumb>
  </Primitive.Control></div>
</Primitive.Root>
