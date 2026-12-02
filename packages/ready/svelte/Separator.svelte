<script lang="ts">
  import { resolveSlotClass } from '../component-api'
  import { Separator as Primitive } from '@destyler-kit/svelte/separator';
  import type { SeparatorProps } from '../Separator';

  let { orientation = 'horizontal', slotProps }: SeparatorProps = $props();
</script>

<Primitive.Root class={resolveSlotClass(slotProps, 'root', 'rd-component')} {orientation} />
