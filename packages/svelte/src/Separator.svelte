<script lang="ts">
  import { resolveSlotClass } from '../../shared/component-api'
  import { Separator as Primitive } from '@destyler-kit/svelte/separator';
  import type { SeparatorProps } from '../../shared/Separator';

  let { orientation = 'horizontal', slotProps }: SeparatorProps = $props();
</script>

<Primitive.Root class={resolveSlotClass(slotProps, 'root', 'rd-component')} {orientation} />
