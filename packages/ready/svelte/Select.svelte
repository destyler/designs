<script lang="ts">
  import { untrack } from 'svelte'
  import { resolveFieldApi, resolveSingleSelection, toSingleSelection, resolveRootApi, attachRootRef, attachNativeRef, resolveSlotClass, resolveRecipeApi } from '../component-api'
  import { validateAccessibleText } from '../accessible-text'
  import { useFieldContext } from '@destyler-ui/svelte/field'
  import HiddenSelect from './HiddenSelect.svelte'
  import { tick } from 'svelte'
  import { Select, createListCollection } from '@destyler-ui/svelte/select'
  import type { SelectProps } from '../types'
  import { validateSelectOptions } from '../select-options'
  let { label, options, value, defaultValue, name, required, error, description, placeholder = 'Choose an option', emptyMessage = 'No options available', disabled, onValueChange, rootProps, rootRef, triggerRef, slotProps, size }: SelectProps = $props()
  let local = $state(untrack(() => defaultValue ?? ''))
  let element: HTMLDivElement
  const errorId=$props.id();const descriptionId=`${errorId}-description`;const emptyId=`${errorId}-empty`;const field=useFieldContext()
  const api=$derived(resolveFieldApi({description,error,required,disabled,name},{description:descriptionId,error:errorId,empty:emptyId},field?.(),options.length===0))
  const describedBy=$derived(api.accessibility.describedBy)
  $effect(()=>{element?.querySelector('select')?.setCustomValidity(error??'')})
  function change(value: string) {
    local = value; onValueChange?.(value)
    void tick().then(() => setTimeout(syncHidden, 0))
  }
  const requested = $derived(value ?? local)
  // Normalize only the native control; the primitive retains the requested reset baseline.
  const selection = $derived(resolveSingleSelection(requested, options))
  const current = $derived(selection.visibleValue)
  function syncHidden() {
    const value = current
    const select = element?.querySelector('select')
    if (!select?.isConnected) return
    for (const option of select.options) option.toggleAttribute('selected', option.value === value)
    select.value = value
  }
  $effect(() => { current; options.map(item => item.value); const timer = setTimeout(syncHidden, 0); return () => clearTimeout(timer) })
  const collection = $derived(createListCollection({ items: (validateAccessibleText(emptyMessage,'Select','emptyMessage'),validateSelectOptions(options)) }))
  const accessibleEmpty=$derived(validateAccessibleText(emptyMessage,'Select','emptyMessage'))
  // Validate even when the collection is nonempty.
  $effect(()=>{accessibleEmpty})
  const accessibleLabel=$derived(validateAccessibleText(label,'Select','label'))
  const root=$derived(resolveRootApi(rootProps))
  $effect(()=>{const callback=rootRef,node=element;return untrack(()=>attachRootRef(callback,node))})
  $effect(()=>{const callback=triggerRef,node=element;return untrack(()=>attachNativeRef('select',callback,node))})
</script>
<div bind:this={element} class={root.className} {...root.attributes} {...resolveRecipeApi('select',{size})}><Select.Root class={resolveSlotClass(slotProps,'root')} {required} invalid={api.behavior.invalid} {collection} {name} value={selection.primitiveValue} {disabled} onValueChange={details => change(toSingleSelection(details.value))}>
  <Select.Label class={resolveSlotClass(slotProps,'label')}>{accessibleLabel}</Select.Label><Select.Control class={resolveSlotClass(slotProps,'control')}><Select.Trigger class={resolveSlotClass(slotProps,'trigger')} data-placeholder-shown={current?undefined:''} aria-required={api.accessibility.required||undefined} aria-describedby={describedBy}><Select.ValueText class={resolveSlotClass(slotProps,'valueText')} {placeholder} /><Select.Indicator class={resolveSlotClass(slotProps,'indicator')} aria-hidden="true">⌄</Select.Indicator></Select.Trigger></Select.Control>{#if api.text.hasDescription}<p id={descriptionId} class={resolveSlotClass(slotProps,'description','rd-description')}>{description}</p>{/if}
  {#if options.length===0}<span id={emptyId} class={resolveSlotClass(slotProps,'empty','rd-empty')}>{accessibleEmpty}</span>{/if}<Select.Positioner class={resolveSlotClass(slotProps,'positioner')}><Select.Content class={resolveSlotClass(slotProps,'content')}>{#each options as item (item.value)}<Select.Item class={resolveSlotClass(slotProps,'item')} {item}><Select.ItemText class={resolveSlotClass(slotProps,'itemText')}>{item.label}</Select.ItemText><Select.ItemIndicator class={resolveSlotClass(slotProps,'itemIndicator')} aria-hidden="true">✓</Select.ItemIndicator></Select.Item>{/each}</Select.Content></Select.Positioner><HiddenSelect descriptionId={api.text.hasDescription?descriptionId:undefined} emptyId={options.length===0?emptyId:undefined} errorId={error?errorId:undefined} invalid={api.behavior.invalid} />
</Select.Root>{#if error}<span id={errorId} class={resolveSlotClass(slotProps,'error','rd-error')}>{error}</span>{/if}</div>
