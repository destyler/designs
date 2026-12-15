<script lang="ts">
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
  import { onDestroy, untrack } from 'svelte'
  import { NavigationMenu as Primitive } from '@destyler-kit/svelte/navigation-menu'
  import { createNavigationHoverIntent, initialNavigationActive, navigationActiveTracking, navigationLinkCurrent, navigationEscape, navigationFocusOut, navigationLinkClick, navigationLinkKeys, navigationTriggerDirection, prepareNavigationMenu } from './model.js'
import NavigationContent from './content.svelte'
import type { NavigationMenuProps, NavigationMenuLink } from './types.js'

  let { label, items, onValueChange, slotProps, size, triggerMode, activeId, defaultActiveId, onActiveChange }: NavigationMenuProps = $props()
  const entries = $derived(prepareNavigationMenu(label, items))
  const tracking = $derived(navigationActiveTracking(entries, activeId, defaultActiveId))
  let localActive = $state(untrack(() => initialNavigationActive(entries, defaultActiveId)))
  const current = $derived(activeId !== undefined ? activeId : localActive)
  const intent = createNavigationHoverIntent()
  $effect(() => intent.mode(triggerMode))
  onDestroy(intent.dispose)
  function select(link: NavigationMenuLink) {
    if (tracking && activeId === undefined) localActive = link.id
    onActiveChange?.(link.id)
  }
</script>

<Primitive.Root class={resolveSlotClass(slotProps, 'root', 'rd-component rd-navigation-menu')} {...resolveRecipeApi("navigation-menu", { size })} aria-label={label} disableHoverTrigger disablePointerLeaveClose
  onValueChange={event => { intent.changed(); onValueChange?.(event.value) }}>
  <Primitive.Context>
    {#snippet render(api)}
      <Primitive.List class={resolveSlotClass(slotProps, 'list')} role="list" onpointerover={event => intent.over(event, api())} onpointerout={event => intent.out(event, api())}
        onpointerdowncapture={intent.pointerDown} onclickcapture={intent.click}
        onkeydowncapture={event => { intent.keyboard(); navigationTriggerDirection(event, api()) }}
        onkeydown={event => navigationEscape(event, api())} onfocusout={event => navigationFocusOut(event, api())}>
        {#each entries as item (item.id)}
          <Primitive.Item class={resolveSlotClass(slotProps, 'item')} value={item.id} role="listitem">
            {#if 'href' in item}
              <a class={resolveSlotClass(slotProps, 'link')} href={item.href} aria-current={navigationLinkCurrent(item, tracking, current)}
                onclick={event => navigationLinkClick(event, api(), () => select(item))} onkeydown={navigationLinkKeys}>{item.label}</a>
            {:else}
              <Primitive.Trigger class={resolveSlotClass(slotProps, 'trigger')} value={item.id} disabled={item.disabled}>
                {item.label}<span aria-hidden="true">⌄</span>
              </Primitive.Trigger>
              <NavigationContent class={resolveSlotClass(slotProps, 'content')} value={item.id}>
                <ul class={resolveSlotClass(slotProps, 'panelLinks', 'rd-navigation-menu-panel-links')} role="list">
                  {#each item.links as link (link.id)}
                    <li>
                      <a class={resolveSlotClass(slotProps, 'link')} href={link.href} aria-current={navigationLinkCurrent(link, tracking, current)}
                        onclick={event => navigationLinkClick(event, api(), () => select(link))} onkeydown={navigationLinkKeys}>{link.label}</a>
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
