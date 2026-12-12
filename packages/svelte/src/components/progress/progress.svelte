<script lang="ts">
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
  import { Progress as Primitive } from '@destyler-kit/svelte/progress';
  import { resolveProgress } from './model.js'
import type { ProgressProps } from './types.js';

  let { label, value, min, max, slotProps, size }: ProgressProps = $props();
  const labelId = $props.id();
  const resolved = $derived(resolveProgress({ label, value, min, max }));
</script>

<Primitive.Root {...resolveRecipeApi("progress", { size })} class={resolveSlotClass(slotProps, 'root', 'rd-component')} value={resolved.value} min={resolved.min} max={resolved.max}>
  <span id={labelId} class={resolveSlotClass(slotProps, 'label', 'rd-progress-label')}>{resolved.label}</span>
  <Primitive.Track class={resolveSlotClass(slotProps, 'track')} aria-labelledby={labelId}>
    <Primitive.Range class={resolveSlotClass(slotProps, 'range')} />
  </Primitive.Track>
  {#if resolved.valueText !== null}
    <span class={resolveSlotClass(slotProps, 'valueText', 'rd-progress-value')} aria-hidden="true">{resolved.valueText}</span>
  {/if}
</Primitive.Root>
