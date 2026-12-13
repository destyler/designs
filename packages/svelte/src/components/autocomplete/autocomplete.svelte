<script lang="ts">
  import { onDestroy, untrack } from 'svelte'
  import { createSlotRecipe } from '../../styled-system/create-slot-recipe.svelte.js'
  import { createRootRef } from '../../hooks/create-component-refs.svelte.js'
  import type { RecipeSlot } from '../../styled-system/recipe-contract.js'
  import { autocompleteStatus, createAutocomplete, initialAutocomplete } from './model.js'
  import { autocompletePositionStyles, type AutocompletePosition } from './position.js'
  import type { AutocompleteProps } from './types.js'

  let props: AutocompleteProps = $props()
  const componentId = $props.id()
  const id = componentId + '-autocomplete'
  const listId = id + '-list'
  let snapshot = $state.raw(untrack(() => initialAutocomplete(props.defaultValue)))
  let position = $state.raw<AutocompletePosition>()
  const controller = createAutocomplete(() => props, () => snapshot, next => { snapshot = next }, next => { position = next })
  onDestroy(controller.dispose)
  $effect(() => {
    if (props.disabled || props.readOnly) untrack(controller.unavailable)
  })
  $effect(() => { const value = props.value; untrack(() => controller.synchronize(value)) })
  let element: HTMLDivElement
  const recipe = createSlotRecipe('autocomplete', () => props, 'rd-component rd-autocomplete')
  createRootRef(() => props.rootRef, () => element)
  const part = (slot: RecipeSlot<'autocomplete'>) => ({
    'data-scope': 'autocomplete',
    'data-part': slot.replace(/[A-Z]/g, char => '-' + char.toLowerCase()),
    class: recipe.slotClass(slot),
  })
  const message = $derived(autocompleteStatus(snapshot, props))
  const open = $derived(!props.disabled && !props.readOnly && (snapshot.phase === 'ready' || message !== undefined))
  const positionCss = $derived(Object.entries(autocompletePositionStyles(position) ?? {}).map(([key, value]) => key + ':' + value).join(';'))
</script>

<div bind:this={element} class={recipe.root.className} {...recipe.root.attributes} {...recipe.root.recipe}>
  <div {...part('root')}>
    <label {...part('label')} for={id}>{props.label}</label>
    <div {...part('anchor')}>
      <div {...part('control')} data-disabled={props.disabled ? '' : undefined}>
        <input {...part('input')} {id} role="combobox" aria-autocomplete="list"
          aria-expanded={open} aria-controls={open ? listId : undefined}
          aria-activedescendant={open && snapshot.active >= 0 ? listId + '-' + snapshot.active : undefined}
          aria-describedby={props.description ? id + '-description' : undefined}
          autocomplete="off" spellcheck={false} name={props.name} required={props.required}
          disabled={props.disabled} readonly={props.readOnly} placeholder={props.placeholder}
          value={snapshot.composing ?? props.value ?? snapshot.local}
          onfocus={event => controller.focus(event.currentTarget)} onblur={controller.blur}
          oninput={event => controller.input(event.currentTarget.value, "isComposing" in event && event.isComposing === true)}
          onkeydowncapture={event => controller.key(event, event.currentTarget, event.isComposing)}
          oncompositionstart={controller.compositionStart}
          oncompositionend={event => controller.compositionEnd(event.currentTarget.value)}
        />
      </div>
      {#if open}
        <div {...part('positioner')} data-placement={position?.side} data-position-strategy={position?.strategy} style={positionCss}>
          <div {...part('content')} id={listId} role="listbox" aria-label={props.label}
            data-placement={position?.side} data-state="open" aria-busy={snapshot.phase === 'loading'}
            data-empty={message !== undefined ? '' : undefined}>
            {#each snapshot.items as row, index}
              <!-- svelte-ignore a11y_click_events_have_key_events -->
              <div {...part('item')} id={listId + '-' + index} role="option"
                aria-selected={snapshot.active === index} aria-disabled={row.disabled || undefined}
                data-highlighted={snapshot.active === index ? '' : undefined}
                data-disabled={row.disabled ? '' : undefined}
                onmousedown={event => event.preventDefault()}
                onpointermove={() => controller.hover(index)} onclick={() => controller.choose(index)}>
                <span {...part('itemText')}>{row.label ?? row.value}</span>
              </div>
            {/each}
          </div>
          {#if message !== undefined}<p {...part('empty')} role="status" data-state="open">{message}</p>{/if}
        </div>
      {/if}
    </div>
    {#if props.description}<p {...part('description')} id={id + '-description'}>{props.description}</p>{/if}
  </div>
</div>
