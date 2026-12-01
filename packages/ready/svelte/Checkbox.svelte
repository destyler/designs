<script lang="ts">
  import { untrack } from 'svelte'
  import { resolveFieldApi, resolveRootApi, attachRootRef, attachNativeRef, resolveSlotClass, resolveRecipeApi } from '../component-api'
  import type { CheckboxProps } from '../types'
  import { validateAccessibleText } from '../accessible-text'
  import { useFieldContext } from '@destyler-ui/svelte/field'
  import { Checkbox } from '@destyler-ui/svelte/checkbox'
  let { label, checked, defaultChecked, name, required, error, description, disabled, onCheckedChange, rootProps, rootRef, inputRef, slotProps, size }: CheckboxProps = $props()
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
<div bind:this={element} class={root.className} {...root.attributes} {...resolveRecipeApi('checkbox',{size})}><Checkbox.Root class={resolveSlotClass(slotProps,'root')} {required} invalid={api.behavior.invalid} checked={checked ?? local} {name} {disabled} onCheckedChange={details => { local = details.checked === true; onCheckedChange?.(local) }}>
  <Checkbox.Control class={resolveSlotClass(slotProps,'control')} aria-describedby={describedBy}><Checkbox.Indicator class={resolveSlotClass(slotProps,'indicator')}><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m5 12 4 4L19 6" /></svg></Checkbox.Indicator></Checkbox.Control><Checkbox.Label class={resolveSlotClass(slotProps,'label')}>{accessibleLabel}</Checkbox.Label><Checkbox.HiddenInput aria-describedby={describedBy} />
</Checkbox.Root>{#if api.text.hasDescription}<p id={descriptionId} class={resolveSlotClass(slotProps,'description','rd-description')}>{description}</p>{/if}{#if error}<span id={errorId} class={resolveSlotClass(slotProps,'error','rd-error')}>{error}</span>{/if}</div>
