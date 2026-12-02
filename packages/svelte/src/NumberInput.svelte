<script lang="ts">
  import { untrack } from 'svelte'
import { resolveRecipeApi, resolveSlotClass, resolveRootApi, attachRootRef } from '../../shared/component-api'
  import { NumberInput as Primitive } from '@destyler-kit/svelte/number-input'
  import { useFieldContext } from '@destyler-kit/svelte/field'
  import { numberInputOptions, type NumberInputProps } from '../../shared/NumberInput'
  import { describeField } from '../../shared/switch-description'

  let { label, description, error, name, form, value, defaultValue, min, max, step, disabled, required, readOnly, onValueChange, slotProps, size, rootProps, rootRef }: NumberInputProps = $props()
  const field = useFieldContext()
  const id = $props.id()
  let root: HTMLDivElement
  const options = $derived(numberInputOptions({ label, min, max, step }))
  const text = $derived(describeField(id, description, error, field?.()?.ariaDescribedby))
  $effect(() => { root?.querySelector('input')?.setCustomValidity(error ?? '') })
  const readyRoot=$derived(resolveRootApi(rootProps))
  $effect(()=>{const callback=rootRef,node=root;return untrack(()=>attachRootRef(callback,node))})
</script>

<div bind:this={root} class={readyRoot.className} {...readyRoot.attributes} {...resolveRecipeApi('number-input',{size})}>
  <Primitive.Root class={resolveSlotClass(slotProps,'root')} {...options} {name} {form} {value} {defaultValue} {disabled} {required} {readOnly}
    invalid={Boolean(error) || field?.()?.invalid} onValueChange={event => onValueChange?.(event.value)}>
    <Primitive.Label class={resolveSlotClass(slotProps,'label')}>{label}</Primitive.Label>
    <Primitive.Control class={resolveSlotClass(slotProps,'control')}>
      <Primitive.DecrementTrigger class={resolveSlotClass(slotProps,'decrementTrigger')}><span aria-hidden="true">−</span></Primitive.DecrementTrigger>
      <Primitive.Input class={resolveSlotClass(slotProps,'input')} aria-describedby={text.describedBy} />
      <Primitive.IncrementTrigger class={resolveSlotClass(slotProps,'incrementTrigger')}><span aria-hidden="true">+</span></Primitive.IncrementTrigger>
    </Primitive.Control>
  </Primitive.Root>
  {#if text.hasDescription}<p id={text.descriptionId} class={resolveSlotClass(slotProps,'description','rd-description')}>{description}</p>{/if}
  {#if error}<p id={text.errorId} class={resolveSlotClass(slotProps,'error','rd-error')}>{error}</p>{/if}
</div>
