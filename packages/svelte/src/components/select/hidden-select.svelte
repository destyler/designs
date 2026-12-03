<script lang="ts">
 import { mergeDescriptionIds } from '../../../../shared/component-api.js'
 import { useSelectContext } from '@destyler-kit/svelte/select'
 import { useFieldContext } from '@destyler-kit/svelte/field'
 let {descriptionId,errorId,emptyId,invalid}:{descriptionId?:string;errorId?:string;emptyId?:string;invalid?:boolean}=$props()
 const select = useSelectContext()
 const field = useFieldContext()
 let element: HTMLSelectElement
 // The primitive clears selectedIndex for its empty array on snapshot updates.
 // Reassert the native empty option after each snapshot, even when the scalar
 // value is unchanged because the parent vetoed a proposed change.
 $effect(() => {
  const api = select()
  const value = api.collection.items.some(item => api.value.includes(api.collection.getItemValue(item) ?? '')) ? api.value[0] : ''
  if (element?.isConnected) element.value = value
 })
</script>
<!-- The polymorphic primitive cannot serialize selected options for SSR.
     Retain its sole native control and all hidden-select/focus/reset attributes. -->
<select bind:this={element} {...select().getHiddenSelectProps()} aria-invalid={(invalid??field?.()?.invalid)||undefined} aria-describedby={mergeDescriptionIds(field?.()?.ariaDescribedby,descriptionId,errorId,emptyId)}>
 {#if !select().collection.items.some(item=>select().value.includes(select().collection.getItemValue(item) ?? ''))}<option value="" selected></option>{/if}
 {#each select().collection.items as item}
  <option value={select().collection.getItemValue(item) ?? ''}
   disabled={select().collection.getItemDisabled(item)}
   selected={select().value.includes(select().collection.getItemValue(item) ?? '')}
  >{select().collection.stringifyItem(item)}</option>
 {/each}
</select>
