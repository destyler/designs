<script lang="ts">
  import { createSlotRecipe } from '../../styled-system/create-slot-recipe.svelte.js'
  import { createRootRef } from '../../hooks/create-component-refs.svelte.js'
  import { onDestroy, untrack } from 'svelte'
  import { Combobox as Primitive, createListCollection } from '@destyler-kit/svelte/combobox'
  import { useFieldContext } from '@destyler-kit/svelte/field'
  import { comboboxOptions, comboboxPosition, comboboxText, comboboxTranslations, createComboboxFocusIntent, filterCombobox, selectedCombobox } from './model.js'
  import type { ComboboxOption, ComboboxProps } from './types.js'
  import EmptyStatus from './empty-status.svelte'
  import { describeField } from '../../hooks/field-api.js'

  let { label, options, value, defaultValue, disabled, readOnly, openOnFocus, description, placeholder, emptyMessage, onValueChange, slotProps, size, rootProps, rootRef }: ComboboxProps = $props()
  const intent = createComboboxFocusIntent()
  onDestroy(intent.dispose)
  let local = $state(untrack(() => defaultValue ?? ''))
  let query = $state<string | null>(null)
  let open = $state(false)
  let exitItems = $state<readonly ComboboxOption[] | null>(null)
  let highlight = $state<string | null>(null)
  const id = $props.id()
  const field = useFieldContext()
  const text = $derived(comboboxText(label, emptyMessage))
  const descriptionProps = $derived(describeField(id, description, undefined, field?.()?.ariaDescribedby))
  const validatedOptions = $derived(comboboxOptions(options))
  const selected = $derived(selectedCombobox(validatedOptions, value ?? local))
  const items = $derived(filterCombobox(validatedOptions, query))
  // Keep the list snapshot visible during Kit's actual exit presence.
  const visibleItems = $derived(exitItems ?? items)
  const collection = $derived(createListCollection({ items }))
  const valueKeys = $derived(selected ? [selected.value] : [])
  function change(keys: string[]) {
    const next = keys[0] ?? ''
    if (open) exitItems ??= items
    if (value === undefined) local = next
    query = null
    onValueChange?.(next)
  }
  function openChange({ open: next }: { open: boolean }) {
    if (next) exitItems = null
    else {
      exitItems ??= items
      query = null
    }
    open = next
  }
  let element:HTMLDivElement
  const recipe = createSlotRecipe('combobox', () => ({ rootProps, slotProps, size }), 'rd-component rd-combobox')
  createRootRef(() => rootRef, () => element)
</script>

<div bind:this={element} class={recipe.root.className} {...recipe.root.attributes} {...recipe.root.recipe}>
  <Primitive.Root class={recipe.slotClass('root')} {collection} value={valueKeys} inputValue={query ?? selected?.label ?? ''}
    highlightedValue={items.some(item => item.value === highlight) ? highlight : null}
    onHighlightChange={({ highlightedValue }) => highlight = highlightedValue} {disabled} {readOnly} openOnClick={openOnFocus} {placeholder} selectionBehavior="preserve" positioning={comboboxPosition} translations={comboboxTranslations}
    onInputValueChange={details => query = details.inputValue} onValueChange={details => change(details.value)}
    onOpenChange={openChange}>
    <Primitive.Label class={recipe.slotClass('label')}>{text.label}</Primitive.Label>
    <Primitive.Control class={recipe.slotClass('control')}>
      <Primitive.Context>
        {#snippet render(api)}
          <Primitive.Input class={recipe.slotClass('input')} aria-describedby={descriptionProps.describedBy} onfocus={event => intent.focus(event, openOnFocus, api().setOpen)} />
        {/snippet}
      </Primitive.Context>
      <Primitive.ClearTrigger class={recipe.slotClass('clearTrigger')} tabindex={0} onpointerdowncapture={event => openOnFocus && intent.suppress(event)} onclickcapture={event => openOnFocus && intent.suppress(event)}><span aria-hidden="true">×</span></Primitive.ClearTrigger>
      <Primitive.Trigger class={recipe.slotClass('trigger')} onpointerdowncapture={event => openOnFocus && intent.suppress(event)} onclickcapture={event => openOnFocus && intent.suppress(event)}><span aria-hidden="true">⌄</span></Primitive.Trigger>
    </Primitive.Control>
    <Primitive.Positioner class={recipe.slotClass('positioner')}>
      <Primitive.Content class={recipe.slotClass('content')} aria-label={text.label} inert={!open} aria-hidden={!open}>
        {#each visibleItems as item (item.value)}
          <Primitive.Item class={recipe.slotClass('item')} {item}>
            <Primitive.ItemText class={recipe.slotClass('itemText')}>{item.label}</Primitive.ItemText>
            <Primitive.ItemIndicator class={recipe.slotClass('itemIndicator')} aria-hidden="true">✓</Primitive.ItemIndicator>
          </Primitive.Item>
        {/each}
      </Primitive.Content>
      {#if !visibleItems.length}<EmptyStatus {open} message={text.emptyMessage} class={recipe.slotClass('empty','rd-combobox-empty')} />{/if}
    </Primitive.Positioner>
  </Primitive.Root>
  {#if descriptionProps.hasDescription}<p id={descriptionProps.descriptionId} class={recipe.slotClass('description','rd-description')}>{description}</p>{/if}
</div>
