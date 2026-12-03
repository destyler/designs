<script lang="ts">
  import { resolveSlotClass } from '../../styled-system/recipe-contract.js'
  import type { Snippet } from 'svelte'
  import { Fieldset as Primitive } from '@destyler-kit/svelte/fieldset'
  import { validateAccessibleText } from '../../../../shared/accessible-text.js'
  import type { FieldsetProps } from '../../../../shared/Fieldset.js'

  let { legend, description, disabled, children, slotProps }: FieldsetProps & { children?: Snippet } = $props()
  const descriptionId = $props.id()
</script>

<Primitive.Root class={resolveSlotClass(slotProps,'root','rd-component')} {disabled} aria-describedby={description?.trim() ? descriptionId : undefined}>
  <Primitive.Legend class={resolveSlotClass(slotProps,'legend')}>{validateAccessibleText(legend, 'Fieldset', 'legend')}</Primitive.Legend>
  {#if description?.trim()}<p id={descriptionId} class={resolveSlotClass(slotProps,'description','rd-description')}>{description}</p>{/if}
  {@render children?.()}
</Primitive.Root>
