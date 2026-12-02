<script lang="ts">
import { resolveRecipeApi, resolveSlotClass, resolveRootApi, attachRootRef } from '../../shared/component-api'
  import { untrack } from 'svelte'
  import { Combobox as Primitive, createListCollection } from '@destyler-kit/svelte/combobox'
  import { useFieldContext } from '@destyler-kit/svelte/field'
  import { comboboxOptions, comboboxPosition, comboboxText, comboboxTranslations, filterCombobox, selectedCombobox, type ComboboxProps } from '../../shared/Combobox'
  import { describeField } from '../../shared/switch-description'

  let { label, options, value, defaultValue, disabled, description, placeholder, emptyMessage, onValueChange, slotProps, size, rootProps, rootRef }: ComboboxProps = $props()
  let local = $state(untrack(() => defaultValue ?? ''))
  let query = $state<string | null>(null)
  let open = $state(false)
  let highlight = $state<string | null>(null)
  const id = $props.id()
  const field = useFieldContext()
  const text = $derived(comboboxText(label, emptyMessage))
  const descriptionProps = $derived(describeField(id, description, undefined, field?.()?.ariaDescribedby))
  const validatedOptions = $derived(comboboxOptions(options))
  const selected = $derived(selectedCombobox(validatedOptions, value ?? local))
  const items = $derived(filterCombobox(validatedOptions, query))
  const collection = $derived(createListCollection({ items }))
  const valueKeys = $derived(selected ? [selected.value] : [])
  function change(keys: string[]) {
    const next = keys[0] ?? ''
    if (value === undefined) local = next
    query = null
    onValueChange?.(next)
  }
  let element:HTMLDivElement
  const readyRoot=$derived(resolveRootApi(rootProps,'rd-component rd-combobox'))
  $effect(()=>{const callback=rootRef,node=element;return untrack(()=>attachRootRef(callback,node))})
</script>

<div bind:this={element} class={readyRoot.className} {...readyRoot.attributes} {...resolveRecipeApi('combobox',{size})}>
  <Primitive.Root class={resolveSlotClass(slotProps,'root')} {collection} value={valueKeys} inputValue={query ?? selected?.label ?? ''}
    highlightedValue={items.some(item => item.value === highlight) ? highlight : null}
    onHighlightChange={({ highlightedValue }) => highlight = highlightedValue} {disabled} {placeholder} selectionBehavior="preserve" positioning={comboboxPosition} translations={comboboxTranslations}
    onInputValueChange={details => query = details.inputValue} onValueChange={details => change(details.value)}
    onOpenChange={({ open: next }) => { open = next; if (!next) query = null }}>
    <Primitive.Label class={resolveSlotClass(slotProps,'label')}>{text.label}</Primitive.Label>
    <Primitive.Control class={resolveSlotClass(slotProps,'control')}>
      <Primitive.Input class={resolveSlotClass(slotProps,'input')} aria-describedby={descriptionProps.describedBy} />
      <Primitive.ClearTrigger class={resolveSlotClass(slotProps,'clearTrigger')} tabindex={0}><span aria-hidden="true">×</span></Primitive.ClearTrigger>
      <Primitive.Trigger class={resolveSlotClass(slotProps,'trigger')}><span aria-hidden="true">⌄</span></Primitive.Trigger>
    </Primitive.Control>
    <Primitive.Positioner class={resolveSlotClass(slotProps,'positioner')}>
      <Primitive.Content class={resolveSlotClass(slotProps,'content')} aria-label={text.label}>
        {#each items as item (item.value)}
          <Primitive.Item class={resolveSlotClass(slotProps,'item')} {item}>
            <Primitive.ItemText class={resolveSlotClass(slotProps,'itemText')}>{item.label}</Primitive.ItemText>
            <Primitive.ItemIndicator class={resolveSlotClass(slotProps,'itemIndicator')} aria-hidden="true">✓</Primitive.ItemIndicator>
          </Primitive.Item>
        {/each}
      </Primitive.Content>
      {#if open && !items.length}<p role="status" aria-live="polite" class={resolveSlotClass(slotProps,'empty','rd-combobox-empty')}>{text.emptyMessage}</p>{/if}
    </Primitive.Positioner>
  </Primitive.Root>
  {#if descriptionProps.hasDescription}<p id={descriptionProps.descriptionId} class={resolveSlotClass(slotProps,'description','rd-description')}>{description}</p>{/if}
</div>
