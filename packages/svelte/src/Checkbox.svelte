<script lang="ts">
  import { untrack } from 'svelte'
  import { resolveFieldApi, resolveRootApi, attachRootRef, attachNativeRef, resolveSlotClass, resolveRecipeApi } from '../../shared/component-api'
  import type { CheckboxProps } from '../../shared/types'
  import { validateAccessibleText } from '../../shared/accessible-text'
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
  const root=$derived(resolveRootApi(rootProps))
  $effect(()=>{const callback=rootRef,node=element;return untrack(()=>attachRootRef(callback,node))})
  $effect(()=>{const callback=inputRef,node=element;return untrack(()=>attachNativeRef('checkbox',callback,node))})
</script>
<div bind:this={element} class={root.className} {...root.attributes} {...resolveRecipeApi('checkbox',{size,variant})}><Primitive.Root class={resolveSlotClass(slotProps,'root')} {required} invalid={api.behavior.invalid} checked={checked ?? local} {name} {disabled} onCheckedChange={details => { local = details.checked === true; onCheckedChange?.(local) }}>
  <Primitive.Control class={resolveSlotClass(slotProps,'control')} aria-describedby={describedBy}><Primitive.Indicator class={resolveSlotClass(slotProps,'indicator')}><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m5 12 4 4L19 6" /></svg></Primitive.Indicator></Primitive.Control><Primitive.Label class={resolveSlotClass(slotProps,'label')}>{accessibleLabel}</Primitive.Label><Primitive.HiddenInput aria-describedby={describedBy} />
</Primitive.Root>{#if api.text.hasDescription}<p id={descriptionId} class={resolveSlotClass(slotProps,'description','rd-description')}>{description}</p>{/if}{#if error}<span id={errorId} class={resolveSlotClass(slotProps,'error','rd-error')}>{error}</span>{/if}</div>
