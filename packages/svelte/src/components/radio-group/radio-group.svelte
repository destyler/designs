<script lang="ts">
  import { createSlotRecipe } from '../../styled-system/create-slot-recipe.svelte.js'
  import { resolveOrientation } from '../../styled-system/recipe-contract.js'
  import { Radio as Primitive } from '@destyler-kit/svelte/radio'
  import { radioItemIds, validateRadioGroup } from './model.js'
import type { RadioGroupProps } from './types.js'

  let { label, items, value, defaultValue, disabled, name, required, orientation, size, onValueChange, slotProps }: RadioGroupProps = $props()
  const id = $props.id()
  const ids = radioItemIds(id)
  const options = $derived(validateRadioGroup(label, items))
  const recipe = createSlotRecipe('radio-group', () => ({ size, orientation, slotProps }))
</script>

<Primitive.Root class={recipe.slotClass('root','rd-component rd-radio-group')} {...recipe.root.recipe} {ids} {value} {defaultValue} {disabled} {name}
  orientation={resolveOrientation('radio-group',orientation)} aria-required={required || undefined} aria-disabled={disabled || undefined}
  onValueChange={event => onValueChange?.(event.value)}>
  <Primitive.Label class={recipe.slotClass('label')}>{label}</Primitive.Label>
  <div class={recipe.slotClass('items','rd-radio-group-items')}>
    {#each options as item (item.value)}
      <Primitive.Item class={recipe.slotClass('item')} value={item.value} disabled={item.disabled}>
        <Primitive.ItemControl class={recipe.slotClass('itemControl')} />
        <Primitive.ItemText class={recipe.slotClass('itemText')}>{item.label}</Primitive.ItemText>
        <Primitive.ItemHiddenInput {required} />
      </Primitive.Item>
    {/each}
  </div>
</Primitive.Root>
