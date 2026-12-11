<script lang="ts">
  import { createSlotRecipe } from '../../styled-system/create-slot-recipe.svelte.js'
  import { createRootRef } from '../../hooks/create-component-refs.svelte.js'
  import { NumberInput as Primitive } from '@destyler-kit/svelte/number-input'
  import { useFieldContext } from '@destyler-kit/svelte/field'
  import { numberInputOptions } from './model.js'
import type { NumberInputProps } from './types.js'
  import { describeField } from '../../hooks/field-api.js'

  let { label, description, error, name, form, value, defaultValue, min, max, step, spinOnPress, spinDelay, spinInterval, stopSpinOnPointerLeave, disabled, required, readOnly, onValueChange, slotProps, size, rootProps, rootRef }: NumberInputProps = $props()
  const field = useFieldContext()
  const id = $props.id()
  let root: HTMLDivElement
  const options = $derived(numberInputOptions({ label, min, max, step, spinOnPress, spinDelay, spinInterval, stopSpinOnPointerLeave }))
  const text = $derived(describeField(id, description, error, field?.()?.ariaDescribedby))
  $effect(() => { root?.querySelector('input')?.setCustomValidity(error ?? '') })
  const recipe = createSlotRecipe('number-input', () => ({ rootProps, slotProps, size }))
  createRootRef(() => rootRef, () => root)
</script>

<div bind:this={root} class={recipe.root.className} {...recipe.root.attributes} {...recipe.root.recipe}>
  <Primitive.Root class={recipe.slotClass('root')} {...options} {name} {form} {value} {defaultValue} {disabled} {required} {readOnly}
    invalid={Boolean(error) || field?.()?.invalid} onValueChange={event => onValueChange?.(event.value)}>
    <Primitive.Label class={recipe.slotClass('label')}>{label}</Primitive.Label>
    <Primitive.Control class={recipe.slotClass('control')}>
      <Primitive.DecrementTrigger class={recipe.slotClass('decrementTrigger')}><span aria-hidden="true">−</span></Primitive.DecrementTrigger>
      <Primitive.Input class={recipe.slotClass('input')} aria-describedby={text.describedBy} />
      <Primitive.IncrementTrigger class={recipe.slotClass('incrementTrigger')}><span aria-hidden="true">+</span></Primitive.IncrementTrigger>
    </Primitive.Control>
  </Primitive.Root>
  {#if text.hasDescription}<p id={text.descriptionId} class={recipe.slotClass('description','rd-description')}>{description}</p>{/if}
  {#if error}<p id={text.errorId} class={recipe.slotClass('error','rd-error')}>{error}</p>{/if}
</div>
