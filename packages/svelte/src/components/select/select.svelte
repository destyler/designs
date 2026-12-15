<script lang="ts">
  import { createSlotRecipe } from '../../styled-system/create-slot-recipe.svelte.js'
  import { createRootRef, createNativeControlRef } from '../../hooks/create-component-refs.svelte.js'
  import { untrack } from 'svelte'
  import { resolveFieldApi } from '../../hooks/field-api.js'
import { resolveSingleSelection, toSingleSelection, validateSelectOptions } from './model.js'
  import { validateAccessibleText } from '../../utils/accessible-text.js'
  import { useFieldContext } from '@destyler-kit/svelte/field'
  import HiddenSelect from './hidden-select.svelte'
  import SelectContent from './content.svelte'
  import EmptyMessage from './empty-message.svelte'
  import { tick } from 'svelte'
  import { Select as Primitive, createListCollection } from '@destyler-kit/svelte/select'
  import type { SelectProps } from './types.js'

  let { label, options, value, defaultValue, name, required, error, description, placeholder = 'Choose an option', emptyMessage = 'No options available', disabled, onValueChange, rootProps, rootRef, triggerRef, slotProps, size, variant }: SelectProps = $props()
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
  const recipe = createSlotRecipe('select', () => ({ rootProps, slotProps, size, variant }))
  createRootRef(() => rootRef, () => element)
  createNativeControlRef('select', () => triggerRef, () => element)
</script>
<div bind:this={element} class={recipe.root.className} {...recipe.root.attributes} {...recipe.root.recipe}><Primitive.Root class={recipe.slotClass('root')} {required} invalid={api.behavior.invalid} positioning={{ gutter: 4 }} {collection} {name} value={selection.primitiveValue} {disabled} onValueChange={details => change(toSingleSelection(details.value))}>
  <Primitive.Label class={recipe.slotClass('label')}>{accessibleLabel}</Primitive.Label><Primitive.Control class={recipe.slotClass('control')}><Primitive.Trigger class={recipe.slotClass('trigger')} data-placeholder-shown={current?undefined:''} aria-required={api.accessibility.required||undefined} aria-describedby={describedBy}><Primitive.ValueText class={recipe.slotClass('valueText')} {placeholder} /><Primitive.Indicator class={recipe.slotClass('indicator')} aria-hidden="true">⌄</Primitive.Indicator></Primitive.Trigger></Primitive.Control>{#if api.text.hasDescription}<p id={descriptionId} class={recipe.slotClass('description','rd-description')}>{description}</p>{/if}
  <Primitive.Positioner class={recipe.slotClass('positioner')}><SelectContent class={recipe.slotClass('content')} describedBy={options.length===0?emptyId:undefined}>{#each options as item (item.value)}<Primitive.Item class={recipe.slotClass('item')} {item}><Primitive.ItemText class={recipe.slotClass('itemText')}>{item.label}</Primitive.ItemText><Primitive.ItemIndicator class={recipe.slotClass('itemIndicator')} aria-hidden="true">✓</Primitive.ItemIndicator></Primitive.Item>{/each}</SelectContent>{#if options.length===0}<EmptyMessage id={emptyId} class={recipe.slotClass('empty','rd-empty')}>{accessibleEmpty}</EmptyMessage>{/if}</Primitive.Positioner><HiddenSelect descriptionId={api.text.hasDescription?descriptionId:undefined} emptyId={options.length===0?emptyId:undefined} errorId={error?errorId:undefined} invalid={api.behavior.invalid} />
</Primitive.Root>{#if error}<span id={errorId} class={recipe.slotClass('error','rd-error')}>{error}</span>{/if}</div>
