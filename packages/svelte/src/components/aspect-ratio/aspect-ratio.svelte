<script lang="ts">
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
  import { AspectRatio as Primitive } from '@destyler-kit/svelte/aspect-ratio';
  import type { Snippet } from 'svelte';
  import { validateAspectRatio } from './model.js'
import type { AspectRatioProps } from './types.js';

  let { ratio, children, slotProps }: AspectRatioProps & { children?: Snippet } = $props();
  const validRatio = $derived(validateAspectRatio(ratio));
</script>

<Primitive.Root {...resolveRecipeApi("aspect-ratio", {})} class={resolveSlotClass(slotProps, 'root', 'rd-component')} ratio={validRatio}>
  <Primitive.Content class={resolveSlotClass(slotProps, 'content')}>{@render children?.()}</Primitive.Content>
</Primitive.Root>
