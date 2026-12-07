<script lang="ts">
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
  import { Avatar as Primitive } from '@destyler-kit/svelte/avatar';
  import { resolveAvatar } from './model.js'
import type { AvatarProps } from './types.js';

  let { alt, src, fallback, dot, slotProps, size }: AvatarProps = $props();
  const resolved = $derived(resolveAvatar({ alt, src, fallback, dot }));
</script>

{#key resolved.source}
  <Primitive.Root {...resolveRecipeApi("avatar", { size })} class={resolveSlotClass(slotProps, 'root', 'rd-component rd-avatar')} role={resolved.label ? 'img' : undefined} aria-label={resolved.label} aria-hidden={resolved.label ? undefined : true}>
    {#if resolved.source}<Primitive.Image class={resolveSlotClass(slotProps, 'image')} src={resolved.source} alt="" aria-hidden="true" />{/if}
    <Primitive.Fallback class={resolveSlotClass(slotProps, 'fallback')} aria-hidden="true">{resolved.text}</Primitive.Fallback>
    {#if resolved.dot}<span class={resolveSlotClass(slotProps, 'dot', 'rd-avatar-dot')} aria-hidden="true"></span>{/if}
  </Primitive.Root>
{/key}
