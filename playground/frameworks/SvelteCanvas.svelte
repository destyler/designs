<script lang="ts">
  import { createRawSnippet, untrack, type Component } from 'svelte'
  import type { Readable } from 'svelte/store'
  import * as components from '../../packages/svelte/src'
  import { componentFor, controlledProps, initialControlledValue, type Demo, type DemoArgs } from '../demo-types'

  let { name, demo, args }: { name: string; demo: Demo; args: Readable<DemoArgs> } = $props()
  let previousRequested = untrack(() => initialControlledValue(demo.controlled, demo.args))
  let value = $state(previousRequested)
  $effect(() => {
    const requested = initialControlledValue(demo.controlled, $args)
    if (requested !== previousRequested) {
      previousRequested = requested
      value = requested
    }
  })
  const controlled = $derived(controlledProps(demo.controlled, value, next => { value = next }))
  const DemoComponent = $derived(componentFor<Component>(components, name))
  const forId = $derived(name === 'Label' ? $args.for as string | undefined : undefined)
  const controller = $derived(demo.action ? components.createToastController() : undefined)
  const slots = $derived(Object.fromEntries(Object.entries(demo.slots ?? {}).map(([key, text]) => [key,
    createRawSnippet(() => ({
      render: () => '<span></span>',
      setup: (node) => { node.textContent = text },
    })),
  ])))
</script>

{#snippet content()}
  {#if typeof demo.child === 'string'}
    {demo.child}
  {:else if demo.child}
    <components.Field {...demo.child.args} />
  {/if}
{/snippet}

{#if name === 'Separator'}<p>Workspace details</p>{/if}
{#if demo.anchors}<div class="rd-demo-anchors">{#each demo.anchors as anchor (anchor.id)}<button type="button" id={anchor.id} class="rd-component rd-button">{anchor.label}</button>{/each}</div>{/if}
<DemoComponent {...$args} {...controlled} {...slots} {...controller ? { controller } : {}} {...demo.child ? { children: content } : {}} />
{#if demo.controlled}<output aria-label="Current value">{String(value)}</output>{/if}
{#if name === 'Separator'}<p>Notification preferences</p>{/if}
{#if forId}<input id={forId} class="rd-component rd-input" />{/if}
{#if demo.action}
  <button type="button" class="rd-component rd-button" onclick={() => demo.action && controller?.show(demo.action.message)}>{demo.action.label}</button>
{/if}
