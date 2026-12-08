<script lang="ts">
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
  import { NavigationMenu as Primitive } from '@destyler-kit/svelte/navigation-menu'
  import { navigationEscape, navigationFocusOut, navigationLinkClick, navigationLinkKeys, navigationTriggerDirection, prepareNavigationMenu } from './model.js'
import NavigationContent from './content.svelte'
import type { NavigationMenuProps } from './types.js'

  let { label, items, onValueChange, slotProps, size }: NavigationMenuProps = $props()
  const entries = $derived(prepareNavigationMenu(label, items))
</script>

<Primitive.Root class={resolveSlotClass(slotProps, 'root', 'rd-component rd-navigation-menu')} {...resolveRecipeApi("navigation-menu", { size })} aria-label={label} disableHoverTrigger disablePointerLeaveClose
  onValueChange={event => onValueChange?.(event.value)}>
  <Primitive.Context>
    {#snippet render(api)}
      <Primitive.List class={resolveSlotClass(slotProps, 'list')} role="list" onkeydowncapture={event => navigationTriggerDirection(event, api())}
        onkeydown={event => navigationEscape(event, api())} onfocusout={event => navigationFocusOut(event, api())}>
        {#each entries as item (item.id)}
          <Primitive.Item class={resolveSlotClass(slotProps, 'item')} value={item.id} role="listitem">
            {#if 'href' in item}
              <a class={resolveSlotClass(slotProps, 'link')} href={item.href} aria-current={item.current ? 'page' : undefined}
                onclick={event => navigationLinkClick(event, api())} onkeydown={navigationLinkKeys}>{item.label}</a>
            {:else}
              <Primitive.Trigger class={resolveSlotClass(slotProps, 'trigger')} value={item.id} disabled={item.disabled}>
                {item.label}<span aria-hidden="true">⌄</span>
              </Primitive.Trigger>
              <NavigationContent class={resolveSlotClass(slotProps, 'content')} value={item.id}>
                <ul class={resolveSlotClass(slotProps, 'panelLinks', 'rd-navigation-menu-panel-links')} role="list">
                  {#each item.links as link (link.id)}
                    <li>
                      <a class={resolveSlotClass(slotProps, 'link')} href={link.href} aria-current={link.current ? 'page' : undefined}
                        onclick={event => navigationLinkClick(event, api())} onkeydown={navigationLinkKeys}>{link.label}</a>
                    </li>
                  {/each}
                </ul>
              </NavigationContent>
            {/if}
          </Primitive.Item>
        {/each}
      </Primitive.List>
    {/snippet}
  </Primitive.Context>
</Primitive.Root>
