<script lang="ts">
  import { createSlotRecipe } from '../../styled-system/create-slot-recipe.svelte.js'
  import { createRootRef, createNativeControlRef } from '../../hooks/create-component-refs.svelte.js'
  import { untrack } from 'svelte'
  import { resolveFieldApi } from '../../../../shared/component-api.js'
  import type { CheckboxProps } from '../../../../shared/types.js'
  import { validateAccessibleText } from '../../../../shared/accessible-text.js'
  import { useFieldContext } from '@destyler-kit/svelte/field'
  import { Checkbox as Primitive } from '@destyler-kit/svelte/checkbox'
  let { label, checked, defaultChecked, name, required, error, description, disabled, onCheckedChange, rootProps, rootRef, inputRef, slotProps, size, variant }: CheckboxProps = $props()
  let local = $state(untrack(() => defaultChecked ?? false))
  let element:HTMLDivElement
  const errorId=$props.id();const descriptionId=`${errorId}-description`;const field=useFieldContext()
  const api=$derived(resolveFieldApi({description,error,required,disabled,name},{description:descriptionId,error:errorId},field?.()))
  const describedBy=$derived(api.accessibility.describedBy)
  $effect(()=>{element?.querySelector('input')?.setCustomValidity(error??'')})
  const accessibleLabel=$derived(validateAccessibleText(label,'Checkbox','label'))
  const recipe = createSlotRecipe('checkbox', () => ({ rootProps, slotProps, size, variant }))
  createRootRef(() => rootRef, () => element)
  createNativeControlRef('checkbox', () => inputRef, () => element)
</script>
<div bind:this={element} class={recipe.root.className} {...recipe.root.attributes} {...recipe.root.recipe}><Primitive.Root class={recipe.slotClass('root')} {required} invalid={api.behavior.invalid} checked={checked ?? local} {name} {disabled} onCheckedChange={details => { local = details.checked === true; onCheckedChange?.(local) }}>
  <Primitive.Control class={recipe.slotClass('control')} aria-describedby={describedBy}><Primitive.Indicator class={recipe.slotClass('indicator')}><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m5 12 4 4L19 6" /></svg></Primitive.Indicator></Primitive.Control><Primitive.Label class={recipe.slotClass('label')}>{accessibleLabel}</Primitive.Label><Primitive.HiddenInput aria-describedby={describedBy} />
</Primitive.Root>{#if api.text.hasDescription}<p id={descriptionId} class={recipe.slotClass('description','rd-description')}>{description}</p>{/if}{#if error}<span id={errorId} class={recipe.slotClass('error','rd-error')}>{error}</span>{/if}</div>
