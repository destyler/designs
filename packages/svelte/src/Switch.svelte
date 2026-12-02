<script lang="ts">
  import { untrack } from 'svelte'
  import { resolveRootApi, attachRootRef, attachNativeRef, resolveSlotClass, resolveRecipeApi } from '../../shared/component-api'
  import { Switch as Primitive } from '@destyler-kit/svelte/switch'
  import { useFieldContext } from '@destyler-kit/svelte/field'
  import { validateAccessibleText } from '../../shared/accessible-text'
  import { describeField } from '../../shared/switch-description'
  import type { SwitchProps } from '../../shared/types'

  let { label, description, error, checked, defaultChecked, disabled, required, name, value, onCheckedChange, rootProps, rootRef, inputRef, slotProps, size }: SwitchProps = $props()
  const field = useFieldContext()
  const id = $props.id()
  let element: HTMLDivElement
  const text = $derived(describeField(id, description, error, field?.()?.ariaDescribedby))
  $effect(() => { element?.querySelector('input')?.setCustomValidity(error ?? '') })
  const root=$derived(resolveRootApi(rootProps))
  $effect(()=>{const callback=rootRef,node=element;return untrack(()=>attachRootRef(callback,node))})
  $effect(()=>{const callback=inputRef,node=element;return untrack(()=>attachNativeRef('switch',callback,node))})
</script>

<div bind:this={element} class={root.className} {...root.attributes} {...resolveRecipeApi('switch',{size})}>
  <Primitive.Root class={resolveSlotClass(slotProps,'root')} {checked} {defaultChecked} {disabled} {required} {name} {value}
    invalid={Boolean(error) || field?.()?.invalid} onCheckedChange={event => onCheckedChange?.(event.checked)}>
    <Primitive.Control class={resolveSlotClass(slotProps,'control')}><Primitive.Thumb class={resolveSlotClass(slotProps,'thumb')} /></Primitive.Control>
    <Primitive.Label class={resolveSlotClass(slotProps,'label')}>{validateAccessibleText(label, 'Switch', 'label')}</Primitive.Label>
    <Primitive.HiddenInput role="switch" aria-describedby={text.describedBy} />
  </Primitive.Root>
  {#if text.hasDescription}<p id={text.descriptionId} class={resolveSlotClass(slotProps,'description','rd-description')}>{description}</p>{/if}
  {#if error}<p id={text.errorId} class={resolveSlotClass(slotProps,'error','rd-error')}>{error}</p>{/if}
</div>
