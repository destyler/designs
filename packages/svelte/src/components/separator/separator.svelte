<script lang="ts">
  import { resolveSlotClass } from '../../styled-system/recipe-contract.js'
  import { Separator as Primitive } from '@destyler-kit/svelte/separator';
  import type { SeparatorProps } from '../../../../shared/Separator.js';

  let { orientation = 'horizontal', slotProps }: SeparatorProps = $props();
</script>

<Primitive.Root class={resolveSlotClass(slotProps, 'root', 'rd-component')} {orientation} />
