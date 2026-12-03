<script lang="ts">
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
  import { Separator as Primitive } from '@destyler-kit/svelte/separator';
  import type { SeparatorProps } from './types.js';

  let { orientation = 'horizontal', slotProps }: SeparatorProps = $props();
</script>

<Primitive.Root {...resolveRecipeApi("separator", { orientation })} class={resolveSlotClass(slotProps, 'root', 'rd-component')} {orientation} />
