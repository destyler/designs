<script lang="ts">
import { resolveRecipeApi, resolveOrientation, resolveSlotClass } from '../../shared/component-api'
  import { Radio as Primitive } from '@destyler-kit/svelte/radio'
  import { radioItemIds, validateRadioGroup, type RadioGroupProps } from '../../shared/RadioGroup'

  let { label, items, value, defaultValue, disabled, name, required, orientation, size, onValueChange, slotProps }: RadioGroupProps = $props()
  const id = $props.id()
  const ids = radioItemIds(id)
  const options = $derived(validateRadioGroup(label, items))
</script>

<Primitive.Root class={resolveSlotClass(slotProps,'root','rd-component rd-radio-group')} {...resolveRecipeApi('radio-group',{size,orientation})} {ids} {value} {defaultValue} {disabled} {name}
  orientation={resolveOrientation('radio-group',orientation)} aria-required={required || undefined} aria-disabled={disabled || undefined}
  onValueChange={event => onValueChange?.(event.value)}>
  <Primitive.Label class={resolveSlotClass(slotProps,'label')}>{label}</Primitive.Label>
  <div class={resolveSlotClass(slotProps,'items','rd-radio-group-items')}>
    {#each options as item (item.value)}
      <Primitive.Item class={resolveSlotClass(slotProps,'item')} value={item.value} disabled={item.disabled}>
        <Primitive.ItemControl class={resolveSlotClass(slotProps,'itemControl')} />
        <Primitive.ItemText class={resolveSlotClass(slotProps,'itemText')}>{item.label}</Primitive.ItemText>
        <Primitive.ItemHiddenInput {required} />
      </Primitive.Item>
    {/each}
  </div>
</Primitive.Root>
