<script lang="ts">
  import { createSlotRecipe } from '../../styled-system/create-slot-recipe.svelte.js'
  import { createRootRef, createNativeControlRef } from '../../hooks/create-component-refs.svelte.js'
  import { Switch as Primitive } from '@destyler-kit/svelte/switch'
  import { useFieldContext } from '@destyler-kit/svelte/field'
  import { validateAccessibleText } from '../../../../shared/accessible-text.js'
  import { describeField } from '../../../../shared/switch-description.js'
  import type { SwitchProps } from '../../../../shared/types.js'

  let { label, description, error, checked, defaultChecked, disabled, required, name, value, onCheckedChange, rootProps, rootRef, inputRef, slotProps, size }: SwitchProps = $props()
  const field = useFieldContext()
  const id = $props.id()
  let element: HTMLDivElement
  const text = $derived(describeField(id, description, error, field?.()?.ariaDescribedby))
  $effect(() => { element?.querySelector('input')?.setCustomValidity(error ?? '') })
  const recipe = createSlotRecipe('switch', () => ({ rootProps, slotProps, size }))
  createRootRef(() => rootRef, () => element)
  createNativeControlRef('switch', () => inputRef, () => element)
</script>

<div bind:this={element} class={recipe.root.className} {...recipe.root.attributes} {...recipe.root.recipe}>
  <Primitive.Root class={recipe.slotClass('root')} {checked} {defaultChecked} {disabled} {required} {name} {value}
    invalid={Boolean(error) || field?.()?.invalid} onCheckedChange={event => onCheckedChange?.(event.checked)}>
    <Primitive.Control class={recipe.slotClass('control')}><Primitive.Thumb class={recipe.slotClass('thumb')} /></Primitive.Control>
    <Primitive.Label class={recipe.slotClass('label')}>{validateAccessibleText(label, 'Switch', 'label')}</Primitive.Label>
    <Primitive.HiddenInput role="switch" aria-describedby={text.describedBy} />
  </Primitive.Root>
  {#if text.hasDescription}<p id={text.descriptionId} class={recipe.slotClass('description','rd-description')}>{description}</p>{/if}
  {#if error}<p id={text.errorId} class={recipe.slotClass('error','rd-error')}>{error}</p>{/if}
</div>
