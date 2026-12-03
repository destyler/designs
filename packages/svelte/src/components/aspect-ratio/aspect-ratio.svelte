<script lang="ts">
  import { resolveSlotClass } from '../../styled-system/recipe-contract.js'
  import { AspectRatio as Primitive } from '@destyler-kit/svelte/aspect-ratio';
  import type { Snippet } from 'svelte';
  import { validateAspectRatio } from './model.js'
import type { AspectRatioProps } from './types.js';

  let { ratio, children, slotProps }: AspectRatioProps & { children?: Snippet } = $props();
  const validRatio = $derived(validateAspectRatio(ratio));
</script>

<Primitive.Root class={resolveSlotClass(slotProps, 'root')} ratio={validRatio}>
  <Primitive.Content class={resolveSlotClass(slotProps, 'content')}>{@render children?.()}</Primitive.Content>
</Primitive.Root>
